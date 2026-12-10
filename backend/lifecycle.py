import base64
import csv
import io
import json
import os
import random
import re
import time
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

import qrcode
from fastapi import APIRouter, Depends, HTTPException, Query, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, Response, StreamingResponse
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

from auth_utils import (
    get_current_user,
    get_user_from_token,
    require_admin,
    require_super_admin,
    require_user_or_admin,
)
from database import get_db
from models import (
    InvoiceOTPVerifyRequest,
    LeadAddonAction,
    LeadAddonCreate,
    LeadMessageCreate,
    QuoteCounterRequest,
    QuoteRevisionCreate,
    RecordingUploadRequest,
)

router = APIRouter()

RECORDINGS_DIR = os.path.join(os.path.dirname(__file__), "uploads", "recordings")
os.makedirs(RECORDINGS_DIR, exist_ok=True)


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")


# ==================== STEALTH-AWARE LIVE WEBSOCKET MANAGER ====================

class ConnectionManager:
    """
    Manages real-time WebSocket rooms per lead and role feeds.
    IMPORTANT: Super Admin connections are tracked strictly in separate watcher structures
    and NEVER appear in participant counts, presence broadcasts, or Admin feeds.
    """

    def __init__(self):
        self.lead_rooms: Dict[int, List[Tuple[WebSocket, Dict[str, Any]]]] = {}
        self.lead_watchers: Dict[int, List[WebSocket]] = {}
        self.admin_feed: List[WebSocket] = []
        self.user_feeds: List[Tuple[WebSocket, int, str]] = []
        self.oversight_feed: List[WebSocket] = []
        self.active_calls: Dict[str, Dict[str, Any]] = {}

    async def connect_lead_participant(self, lead_id: int, ws: WebSocket, user: Dict[str, Any]):
        await ws.accept()
        self.lead_rooms.setdefault(lead_id, []).append((ws, user))
        await self.broadcast_presence(lead_id)

    async def connect_lead_watcher(self, lead_id: int, ws: WebSocket):
        await ws.accept()
        self.lead_watchers.setdefault(lead_id, []).append(ws)

    async def connect_admin_feed(self, ws: WebSocket):
        await ws.accept()
        self.admin_feed.append(ws)

    async def connect_user_feed(self, ws: WebSocket, user_id: int, email: str):
        await ws.accept()
        self.user_feeds.append((ws, user_id, email.strip().lower()))

    async def connect_oversight_feed(self, ws: WebSocket):
        await ws.accept()
        self.oversight_feed.append(ws)

    def disconnect_lead_participant(self, lead_id: int, ws: WebSocket):
        if lead_id in self.lead_rooms:
            self.lead_rooms[lead_id] = [(s, u) for (s, u) in self.lead_rooms[lead_id] if s is not ws]

    def disconnect_lead_watcher(self, lead_id: int, ws: WebSocket):
        if lead_id in self.lead_watchers:
            self.lead_watchers[lead_id] = [s for s in self.lead_watchers[lead_id] if s is not ws]

    def disconnect_admin_feed(self, ws: WebSocket):
        self.admin_feed = [s for s in self.admin_feed if s is not ws]

    def disconnect_user_feed(self, ws: WebSocket):
        self.user_feeds = [(s, uid, em) for (s, uid, em) in self.user_feeds if s is not ws]

    def disconnect_oversight_feed(self, ws: WebSocket):
        self.oversight_feed = [s for s in self.oversight_feed if s is not ws]

    async def _safe_send(self, ws: WebSocket, payload: Dict[str, Any]) -> bool:
        try:
            await ws.send_json(payload)
            return True
        except Exception:
            return False

    async def broadcast_presence(self, lead_id: int):
        room = self.lead_rooms.get(lead_id, [])
        roles = list({u["role"] for (_, u) in room})
        payload = {
            "type": "presence",
            "lead_id": lead_id,
            "data": {
                "online_roles": roles,
                "participant_count": len(room),
            },
        }
        dead = []
        for ws, _ in room:
            if not await self._safe_send(ws, payload):
                dead.append(ws)
        for ws in dead:
            self.disconnect_lead_participant(lead_id, ws)

    async def broadcast_typing(self, lead_id: int, sender_role: str, sender_name: str, is_typing: bool):
        room = self.lead_rooms.get(lead_id, [])
        payload = {
            "type": "typing",
            "lead_id": lead_id,
            "data": {
                "sender_role": sender_role,
                "sender_name": sender_name,
                "is_typing": is_typing,
            },
        }
        for ws, u in room:
            if u["role"] != sender_role:
                await self._safe_send(ws, payload)

    async def send_to_lead_participants(
        self,
        lead_id: int,
        payload: Dict[str, Any],
        target_role: Optional[str] = None,
        exclude_ws: Optional[WebSocket] = None,
    ):
        dead = []
        for ws, u in self.lead_rooms.get(lead_id, []):
            if exclude_ws is not None and ws is exclude_ws:
                continue
            if target_role is not None and u["role"] != target_role:
                continue
            if not await self._safe_send(ws, payload):
                dead.append(ws)
        for ws in dead:
            self.disconnect_lead_participant(lead_id, ws)

    async def send_to_lead_user_feed(self, lead_id: int, payload: Dict[str, Any]):
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT user_id, contact_email FROM planning_requests WHERE id = ?", (lead_id,))
        row = cursor.fetchone()
        conn.close()
        if not row:
            return
        owner_id = row["user_id"]
        owner_email = (row["contact_email"] or "").strip().lower()
        dead = []
        for ws, uid, em in self.user_feeds:
            if (owner_id is not None and uid == owner_id) or (owner_email and em == owner_email):
                if not await self._safe_send(ws, payload):
                    dead.append(ws)
        for ws in dead:
            self.disconnect_user_feed(ws)

    async def send_to_admin_feed(self, payload: Dict[str, Any]):
        dead = []
        for ws in self.admin_feed:
            if not await self._safe_send(ws, payload):
                dead.append(ws)
        for ws in dead:
            self.disconnect_admin_feed(ws)

    async def send_to_oversight(self, lead_id: int, payload: Dict[str, Any]):
        dead_watchers = []
        for ws in self.lead_watchers.get(lead_id, []):
            if not await self._safe_send(ws, payload):
                dead_watchers.append(ws)
        for ws in dead_watchers:
            self.disconnect_lead_watcher(lead_id, ws)

        dead_oversight = []
        for ws in self.oversight_feed:
            if not await self._safe_send(ws, payload):
                dead_oversight.append(ws)
        for ws in dead_oversight:
            self.disconnect_oversight_feed(ws)

    async def broadcast_lead_event(self, lead_id: int, event_type: str, data: Dict[str, Any]):
        payload = {
            "type": event_type,
            "lead_id": lead_id,
            "data": data,
            "timestamp": now_iso(),
        }

        # 1. Deliver to visible room participants (User & Admin only)
        await self.send_to_lead_participants(lead_id, payload)

        # 2. Deliver to Admin & User global feeds
        await self.send_to_admin_feed(payload)
        await self.send_to_lead_user_feed(lead_id, payload)

        # 3. Silently mirror to Super Admin room watchers & global oversight feed
        await self.send_to_oversight(lead_id, payload)

    async def broadcast_oversight_only(self, event_type: str, data: Dict[str, Any]):
        payload = {
            "type": event_type,
            "data": data,
            "timestamp": now_iso(),
        }
        dead = []
        for ws in self.oversight_feed:
            if not await self._safe_send(ws, payload):
                dead.append(ws)
        for ws in dead:
            self.disconnect_oversight_feed(ws)


ws_manager = ConnectionManager()


# ==================== HELPERS & SERIALIZERS ====================

def serialize_lead(row) -> Dict[str, Any]:
    keys = set(row.keys())
    return {
        "id": row["id"],
        "reference_no": row["reference_no"],
        "user_id": row["user_id"] if "user_id" in keys else None,
        "event_type": row["event_type"],
        "event_date": row["event_date"],
        "event_time": row["event_time"] if "event_time" in keys else None,
        "place_name": row["place_name"] if "place_name" in keys else None,
        "map_address": row["map_address"] if "map_address" in keys else None,
        "latitude": row["latitude"] if "latitude" in keys else None,
        "longitude": row["longitude"] if "longitude" in keys else None,
        "location": row["location"],
        "guest_count": row["guest_count"],
        "budget_range": row["budget_range"],
        "style_vibe": row["style_vibe"],
        "services_needed": json.loads(row["services_needed"] or "[]"),
        "venue_preference": row["venue_preference"],
        "special_notes": row["special_notes"],
        "contact_name": row["contact_name"],
        "contact_email": row["contact_email"],
        "contact_phone": row["contact_phone"],
        "estimated_total": row["estimated_total"],
        "status": row["status"],
        "lifecycle_stage": row["lifecycle_stage"] if "lifecycle_stage" in keys and row["lifecycle_stage"] else "NEW_LEAD",
        "negotiation_rounds": row["negotiation_rounds"] if "negotiation_rounds" in keys and row["negotiation_rounds"] is not None else 0,
        "current_quote_id": row["current_quote_id"] if "current_quote_id" in keys else None,
        "final_quote_id": row["final_quote_id"] if "final_quote_id" in keys else None,
        "admin_agreed": bool(row["admin_agreed"]) if "admin_agreed" in keys and row["admin_agreed"] else False,
        "user_agreed": bool(row["user_agreed"]) if "user_agreed" in keys and row["user_agreed"] else False,
        "terms_accepted": bool(row["terms_accepted"]) if "terms_accepted" in keys and row["terms_accepted"] else False,
        "terms_accepted_at": row["terms_accepted_at"] if "terms_accepted_at" in keys else None,
        "invoice_otp_created_at": row["invoice_otp_created_at"] if "invoice_otp_created_at" in keys else None,
        "invoice_verified_at": row["invoice_verified_at"] if "invoice_verified_at" in keys else None,
        "invoice_number": row["invoice_number"] if "invoice_number" in keys else None,
        "created_at": str(row["created_at"]),
    }


def serialize_message(row) -> Dict[str, Any]:
    return {
        "id": row["id"],
        "lead_id": row["lead_id"],
        "sender_role": row["sender_role"],
        "sender_name": row["sender_name"],
        "sender_email": row["sender_email"],
        "message_type": row["message_type"],
        "content": row["content"] or "",
        "metadata": json.loads(row["metadata_json"]) if row["metadata_json"] else {},
        "audio_url": row["audio_url"],
        "audio_duration": row["audio_duration"],
        "created_at": str(row["created_at"]),
    }


def serialize_addon(row) -> Dict[str, Any]:
    return {
        "id": row["id"],
        "lead_id": row["lead_id"],
        "proposed_by_role": row["proposed_by_role"],
        "proposed_by_name": row["proposed_by_name"],
        "title": row["title"],
        "description": row["description"] or "",
        "proposed_price": row["proposed_price"] or 0,
        "status": row["status"],
        "created_at": str(row["created_at"]),
    }


def serialize_quote(row) -> Dict[str, Any]:
    keys = set(row.keys())
    return {
        "id": row["id"],
        "lead_id": row["lead_id"],
        "revision_no": row["revision_no"],
        "created_by_role": row["created_by_role"],
        "created_by_name": row["created_by_name"],
        "items": json.loads(row["items_json"] or "[]"),
        "subtotal": row["subtotal"],
        "discount_type": row["discount_type"],
        "discount_value": row["discount_value"],
        "discount_amount": row["discount_amount"],
        "price_adjustment": row["price_adjustment"],
        "adjustment_reason": row["adjustment_reason"] if "adjustment_reason" in keys else "",
        "tax_percent": row["tax_percent"],
        "tax_amount": row["tax_amount"],
        "grand_total": row["grand_total"],
        "notes": row["notes"] or "",
        "is_final": bool(row["is_final"]),
        "status": row["status"],
        "created_at": str(row["created_at"]),
    }


def serialize_invoice(row) -> Dict[str, Any]:
    return {
        "id": row["id"],
        "invoice_number": row["invoice_number"],
        "lead_id": row["lead_id"],
        "quote_revision_id": row["quote_revision_id"],
        "client_name": row["client_name"],
        "client_email": row["client_email"],
        "client_phone": row["client_phone"],
        "event_type": row["event_type"],
        "event_date": row["event_date"],
        "event_time": row["event_time"],
        "place_name": row["place_name"],
        "map_address": row["map_address"],
        "latitude": row["latitude"],
        "longitude": row["longitude"],
        "guest_count": row["guest_count"],
        "items": json.loads(row["items_json"] or "[]"),
        "subtotal": row["subtotal"],
        "discount_amount": row["discount_amount"],
        "price_adjustment": row["price_adjustment"],
        "tax_percent": row["tax_percent"],
        "tax_amount": row["tax_amount"],
        "grand_total": row["grand_total"],
        "negotiation_rounds": row["negotiation_rounds"],
        "terms_version": row["terms_version"],
        "terms_accepted_at": row["terms_accepted_at"],
        "otp_verified_at": row["otp_verified_at"],
        "created_at": str(row["created_at"]),
    }


def _check_lead_access(lead_row, user: Dict[str, Any]) -> None:
    if not lead_row:
        raise HTTPException(status_code=404, detail="Lead not found")
    if user["role"] in ("admin", "super_admin"):
        return
    owner_id = lead_row["user_id"] if "user_id" in lead_row.keys() else None
    owner_email = (lead_row["contact_email"] or "").strip().lower()
    if owner_id == user["id"] or owner_email == user["email"].strip().lower():
        return
    raise HTTPException(status_code=403, detail="You do not have access to this event lead")


def _insert_message(
    cursor,
    lead_id: int,
    sender_role: str,
    sender_name: str,
    sender_email: Optional[str],
    message_type: str,
    content: str,
    metadata: Optional[Dict[str, Any]] = None,
    audio_url: Optional[str] = None,
    audio_duration: Optional[float] = None,
) -> Dict[str, Any]:
    cursor.execute(
        """
        INSERT INTO lead_messages (
            lead_id, sender_role, sender_name, sender_email,
            message_type, content, metadata_json, audio_url, audio_duration
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            lead_id,
            sender_role,
            sender_name,
            sender_email,
            message_type,
            content,
            json.dumps(metadata or {}),
            audio_url,
            audio_duration,
        ),
    )
    msg_id = cursor.lastrowid
    cursor.execute("SELECT * FROM lead_messages WHERE id = ?", (msg_id,))
    return serialize_message(cursor.fetchone())


def _mask_email(email: str) -> str:
    try:
        local, domain = email.split("@", 1)
        prefix = local[:2] if len(local) > 2 else local[0]
        return f"{prefix}***@{domain}"
    except Exception:
        return "verified***@email"


# ==================== LEAD LISTING & WORKSPACE FETCH ====================

@router.get("/api/leads")
def list_leads(current_user: Dict[str, Any] = Depends(get_current_user)):
    conn = get_db()
    cursor = conn.cursor()

    if current_user["role"] in ("admin", "super_admin"):
        cursor.execute("SELECT * FROM planning_requests ORDER BY id DESC")
    else:
        cursor.execute(
            """
            SELECT * FROM planning_requests
            WHERE user_id = ? OR LOWER(contact_email) = LOWER(?)
            ORDER BY id DESC
            """,
            (current_user["id"], current_user["email"]),
        )
    rows = cursor.fetchall()

    results = []
    for row in rows:
        item = serialize_lead(row)
        cursor.execute(
            "SELECT * FROM quote_revisions WHERE lead_id = ? ORDER BY revision_no DESC LIMIT 1",
            (row["id"],),
        )
        latest_quote = cursor.fetchone()
        item["latest_quote"] = serialize_quote(latest_quote) if latest_quote else None

        cursor.execute("SELECT COUNT(*) FROM lead_messages WHERE lead_id = ?", (row["id"],))
        item["messages_count"] = cursor.fetchone()[0]

        cursor.execute(
            "SELECT COUNT(*) FROM lead_messages WHERE lead_id = ? AND message_type = 'audio'",
            (row["id"],),
        )
        item["recordings_count"] = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM lead_addons WHERE lead_id = ?", (row["id"],))
        item["addons_count"] = cursor.fetchone()[0]

        results.append(item)

    conn.close()
    return results


@router.get("/api/leads/{lead_id}")
def get_lead_workspace(lead_id: int, current_user: Dict[str, Any] = Depends(get_current_user)):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)

    cursor.execute("SELECT * FROM lead_messages WHERE lead_id = ? ORDER BY id ASC", (lead_id,))
    messages = [serialize_message(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM lead_addons WHERE lead_id = ? ORDER BY id ASC", (lead_id,))
    addons = [serialize_addon(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM quote_revisions WHERE lead_id = ? ORDER BY revision_no ASC", (lead_id,))
    quotes = [serialize_quote(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM invoices WHERE lead_id = ?", (lead_id,))
    inv_row = cursor.fetchone()
    invoice = serialize_invoice(inv_row) if inv_row else None

    conn.close()
    return {
        "lead": serialize_lead(lead_row),
        "messages": messages,
        "addons": addons,
        "quotes": quotes,
        "invoice": invoice,
    }


# ==================== LIVE MESSAGING, CALLBACK, CALL, GOOGLE MEET & RECORDINGS ====================

@router.post("/api/leads/{lead_id}/messages")
async def post_lead_message(
    lead_id: int,
    payload: LeadMessageCreate,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)

    allowed_types = {"text", "callback_request"}
    if payload.message_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Unsupported message type")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)

    content = (payload.content or "").strip()
    meta = dict(payload.metadata or {})

    if payload.message_type == "text" and not content:
        conn.close()
        raise HTTPException(status_code=400, detail="Message content cannot be empty")

    if payload.message_type == "callback_request":
        if not content:
            content = "Requested a production desk callback"
        meta.setdefault("callback_status", "requested")

    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role=current_user["role"],
        sender_name=current_user["name"],
        sender_email=current_user["email"],
        message_type=payload.message_type,
        content=content,
        metadata=meta,
    )

    if lead_row["lifecycle_stage"] == "NEW_LEAD":
        cursor.execute(
            "UPDATE planning_requests SET lifecycle_stage = 'IN_NEGOTIATION', status = 'In Negotiation' WHERE id = ?",
            (lead_id,),
        )

    conn.commit()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(lead_id, "new_message", {"message": msg, "lead": updated_lead})
    return {"success": True, "message": msg, "lead": updated_lead}


@router.patch("/api/leads/{lead_id}/messages/{message_id}")
async def update_lead_message_metadata(
    lead_id: int,
    message_id: int,
    request: Request,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Allow Admin to update callback status."""
    require_admin(current_user)
    body = await request.json()

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM lead_messages WHERE id = ? AND lead_id = ?", (message_id, lead_id))
    msg_row = cursor.fetchone()
    if not msg_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Message not found")

    meta = json.loads(msg_row["metadata_json"] or "{}")
    if "callback_status" in body:
        meta["callback_status"] = body["callback_status"]
    if "admin_note" in body:
        meta["admin_note"] = body["admin_note"]

    cursor.execute(
        "UPDATE lead_messages SET metadata_json = ? WHERE id = ?",
        (json.dumps(meta), message_id),
    )
    conn.commit()
    cursor.execute("SELECT * FROM lead_messages WHERE id = ?", (message_id,))
    updated_msg = serialize_message(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(lead_id, "message_updated", {"message": updated_msg})
    return {"success": True, "message": updated_msg}


@router.post("/api/leads/{lead_id}/recordings")
async def upload_voice_recording(
    lead_id: int,
    payload: RecordingUploadRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)

    raw_b64 = payload.audio_base64.strip()
    if "," in raw_b64 and raw_b64.startswith("data:"):
        header, raw_b64 = raw_b64.split(",", 1)
        if not payload.mime_type and ";" in header:
            payload.mime_type = header.split(";")[0].replace("data:", "")

    try:
        audio_bytes = base64.b64decode(raw_b64)
    except Exception:
        conn.close()
        raise HTTPException(status_code=400, detail="Invalid base64 audio payload")

    if len(audio_bytes) == 0:
        conn.close()
        raise HTTPException(status_code=400, detail="Empty audio recording")
    if len(audio_bytes) > 12 * 1024 * 1024:
        conn.close()
        raise HTTPException(status_code=413, detail="Recording exceeds 12 MB limit")

    mime = (payload.mime_type or "audio/webm").lower()
    ext_map = {
        "audio/webm": ".webm",
        "audio/ogg": ".ogg",
        "audio/mp4": ".m4a",
        "audio/mpeg": ".mp3",
        "audio/mp3": ".mp3",
        "audio/wav": ".wav",
        "audio/x-wav": ".wav",
    }
    ext = ext_map.get(mime.split(";")[0].strip(), ".webm")
    filename = f"lead_{lead_id}_{uuid.uuid4().hex[:12]}{ext}"
    filepath = os.path.join(RECORDINGS_DIR, filename)

    with open(filepath, "wb") as f:
        f.write(audio_bytes)

    audio_url = f"/api/recordings/{filename}"
    duration = round(float(payload.duration or 0.0), 1)
    caption = (payload.caption or "").strip() or f"Voice Note ({duration:.0f}s)"

    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role=current_user["role"],
        sender_name=current_user["name"],
        sender_email=current_user["email"],
        message_type="audio",
        content=caption,
        metadata={"mime_type": mime, "size_bytes": len(audio_bytes)},
        audio_url=audio_url,
        audio_duration=duration,
    )

    if lead_row["lifecycle_stage"] == "NEW_LEAD":
        cursor.execute(
            "UPDATE planning_requests SET lifecycle_stage = 'IN_NEGOTIATION', status = 'In Negotiation' WHERE id = ?",
            (lead_id,),
        )

    conn.commit()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(lead_id, "new_message", {"message": msg, "lead": updated_lead})
    return {"success": True, "message": msg, "lead": updated_lead}


@router.get("/api/recordings/{filename}")
def get_recording_file(filename: str):
    safe_name = os.path.basename(filename)
    if not re.match(r"^[A-Za-z0-9_.-]+$", safe_name):
        raise HTTPException(status_code=400, detail="Invalid filename")
    filepath = os.path.join(RECORDINGS_DIR, safe_name)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Recording not found")
    ext = os.path.splitext(safe_name)[1].lower()
    media_types = {
        ".webm": "audio/webm",
        ".ogg": "audio/ogg",
        ".m4a": "audio/mp4",
        ".mp3": "audio/mpeg",
        ".wav": "audio/wav",
    }
    return FileResponse(filepath, media_type=media_types.get(ext, "audio/webm"))


# ==================== ADD-ONS NEGOTIATION (BOTH SIDES) ====================

@router.post("/api/leads/{lead_id}/addons")
async def propose_addon(
    lead_id: int,
    payload: LeadAddonCreate,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)
    if not payload.title.strip():
        raise HTTPException(status_code=400, detail="Add-on title is required")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)

    if lead_row["lifecycle_stage"] == "INVOICE_GENERATED":
        conn.close()
        raise HTTPException(status_code=400, detail="Cannot modify add-ons after invoice generation")

    cursor.execute(
        """
        INSERT INTO lead_addons (lead_id, proposed_by_role, proposed_by_name, title, description, proposed_price, status)
        VALUES (?, ?, ?, ?, ?, ?, 'pending')
        """,
        (
            lead_id,
            current_user["role"],
            current_user["name"],
            payload.title.strip(),
            (payload.description or "").strip(),
            max(0, int(payload.proposed_price)),
        ),
    )
    addon_id = cursor.lastrowid
    cursor.execute("SELECT * FROM lead_addons WHERE id = ?", (addon_id,))
    addon = serialize_addon(cursor.fetchone())

    role_label = "Production Desk" if current_user["role"] == "admin" else "Host"
    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role=current_user["role"],
        sender_name=current_user["name"],
        sender_email=current_user["email"],
        message_type="addon_event",
        content=f"{role_label} proposed add-on: {addon['title']} (₹{addon['proposed_price']:,})",
        metadata={"addon_id": addon_id, "action": "proposed", "addon": addon},
    )

    if lead_row["lifecycle_stage"] == "NEW_LEAD":
        cursor.execute(
            "UPDATE planning_requests SET lifecycle_stage = 'IN_NEGOTIATION', status = 'In Negotiation' WHERE id = ?",
            (lead_id,),
        )

    conn.commit()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(
        lead_id, "addon_updated", {"addon": addon, "message": msg, "lead": updated_lead}
    )
    return {"success": True, "addon": addon, "message": msg, "lead": updated_lead}


@router.patch("/api/leads/{lead_id}/addons/{addon_id}")
async def act_on_addon(
    lead_id: int,
    addon_id: int,
    payload: LeadAddonAction,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)
    if payload.action not in ("approve", "reject"):
        raise HTTPException(status_code=400, detail="Action must be 'approve' or 'reject'")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)

    cursor.execute("SELECT * FROM lead_addons WHERE id = ? AND lead_id = ?", (addon_id, lead_id))
    addon_row = cursor.fetchone()
    if not addon_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Add-on not found")

    if current_user["role"] == "user" and addon_row["proposed_by_role"] == "user":
        conn.close()
        raise HTTPException(status_code=403, detail="Only the production admin can approve client-proposed add-ons")

    new_status = "approved" if payload.action == "approve" else "rejected"
    new_price = (
        max(0, int(payload.adjusted_price))
        if (payload.adjusted_price is not None and current_user["role"] == "admin")
        else addon_row["proposed_price"]
    )

    cursor.execute(
        "UPDATE lead_addons SET status = ?, proposed_price = ? WHERE id = ?",
        (new_status, new_price, addon_id),
    )
    cursor.execute("SELECT * FROM lead_addons WHERE id = ?", (addon_id,))
    addon = serialize_addon(cursor.fetchone())

    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role=current_user["role"],
        sender_name=current_user["name"],
        sender_email=current_user["email"],
        message_type="addon_event",
        content=f"Add-on '{addon['title']}' marked {new_status.upper()} at ₹{addon['proposed_price']:,}",
        metadata={"addon_id": addon_id, "action": new_status, "addon": addon},
    )

    conn.commit()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(
        lead_id, "addon_updated", {"addon": addon, "message": msg, "lead": updated_lead}
    )
    return {"success": True, "addon": addon, "message": msg, "lead": updated_lead}


# ==================== MULTI-ROUND QUOTES, DISCOUNTS, ADJUSTMENTS & AGREEMENT ====================

@router.post("/api/leads/{lead_id}/quotes")
async def create_quote_revision(
    lead_id: int,
    payload: QuoteRevisionCreate,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_admin(current_user)
    if not payload.items:
        raise HTTPException(status_code=400, detail="At least one quotation line item is required")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    if not lead_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Lead not found")

    if lead_row["lifecycle_stage"] == "INVOICE_GENERATED":
        conn.close()
        raise HTTPException(status_code=400, detail="Invoice already generated for this lead")

    computed_items = []
    subtotal = 0
    for item in payload.items:
        qty = max(1, int(item.quantity))
        unit_price = max(0, int(item.unit_price))
        line_total = qty * unit_price
        subtotal += line_total
        computed_items.append(
            {
                "title": item.title.strip() or "Event Service",
                "category": (item.category or "Production").strip(),
                "quantity": qty,
                "unit_price": unit_price,
                "total": line_total,
            }
        )

    discount_type = payload.discount_type if payload.discount_type in ("flat", "percent") else "flat"
    discount_value = max(0.0, float(payload.discount_value or 0.0))
    if discount_type == "percent":
        pct = min(100.0, discount_value)
        discount_amount = int(round(subtotal * pct / 100.0))
    else:
        discount_amount = min(subtotal, int(round(discount_value)))

    price_adjustment = int(payload.price_adjustment or 0)
    taxable = max(0, subtotal - discount_amount + price_adjustment)
    tax_percent = max(0.0, float(payload.tax_percent if payload.tax_percent is not None else 18.0))
    tax_amount = int(round(taxable * tax_percent / 100.0))
    grand_total = taxable + tax_amount

    cursor.execute("SELECT COALESCE(MAX(revision_no), 0) FROM quote_revisions WHERE lead_id = ?", (lead_id,))
    next_rev = int(cursor.fetchone()[0]) + 1

    quote_status = "final_proposed" if payload.is_final else "sent"
    cursor.execute(
        """
        INSERT INTO quote_revisions (
            lead_id, revision_no, created_by_role, created_by_name,
            items_json, subtotal, discount_type, discount_value, discount_amount,
            price_adjustment, adjustment_reason, tax_percent, tax_amount,
            grand_total, notes, is_final, status
        ) VALUES (?, ?, 'admin', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            lead_id,
            next_rev,
            current_user["name"],
            json.dumps(computed_items),
            subtotal,
            discount_type,
            discount_value,
            discount_amount,
            price_adjustment,
            (payload.adjustment_reason or "").strip(),
            tax_percent,
            tax_amount,
            grand_total,
            (payload.notes or "").strip(),
            1 if payload.is_final else 0,
            quote_status,
        ),
    )
    quote_id = cursor.lastrowid
    cursor.execute("SELECT * FROM quote_revisions WHERE id = ?", (quote_id,))
    quote = serialize_quote(cursor.fetchone())

    new_rounds = max(next_rev, int(lead_row["negotiation_rounds"] or 0) + 1)
    if payload.is_final:
        cursor.execute(
            """
            UPDATE planning_requests
            SET negotiation_rounds = ?, current_quote_id = ?, final_quote_id = ?,
                admin_agreed = 1, user_agreed = 0, terms_accepted = 0,
                estimated_total = ?, lifecycle_stage = 'QUOTE_SENT', status = 'Final Quote Proposed'
            WHERE id = ?
            """,
            (new_rounds, quote_id, quote_id, grand_total, lead_id),
        )
    else:
        cursor.execute(
            """
            UPDATE planning_requests
            SET negotiation_rounds = ?, current_quote_id = ?, final_quote_id = NULL,
                admin_agreed = 0, user_agreed = 0, terms_accepted = 0,
                estimated_total = ?, lifecycle_stage = 'QUOTE_SENT', status = ?
            WHERE id = ?
            """,
            (new_rounds, quote_id, grand_total, f"Quote Revision #{next_rev} Sent", lead_id),
        )

    summary_label = (
        f"Final Quotation (Revision #{next_rev}) sent — Grand Total ₹{grand_total:,}"
        if payload.is_final
        else f"Quotation Revision #{next_rev} sent — Grand Total ₹{grand_total:,}"
    )
    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role="admin",
        sender_name=current_user["name"],
        sender_email=current_user["email"],
        message_type="quote_revision",
        content=summary_label,
        metadata={"quote": quote},
    )

    conn.commit()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(
        lead_id, "quote_updated", {"quote": quote, "message": msg, "lead": updated_lead}
    )
    return {"success": True, "quote": quote, "message": msg, "lead": updated_lead}


@router.post("/api/leads/{lead_id}/quotes/{quote_id}/counter")
async def counter_quote_revision(
    lead_id: int,
    quote_id: int,
    payload: QuoteCounterRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)
    if current_user["role"] != "user":
        raise HTTPException(status_code=403, detail="Only event host can submit a counter-offer")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)

    cursor.execute("SELECT * FROM quote_revisions WHERE id = ? AND lead_id = ?", (quote_id, lead_id))
    q_row = cursor.fetchone()
    if not q_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Quote revision not found")

    if lead_row["lifecycle_stage"] == "INVOICE_GENERATED":
        conn.close()
        raise HTTPException(status_code=400, detail="Invoice already generated")

    cursor.execute("UPDATE quote_revisions SET status = 'countered', is_final = 0 WHERE id = ?", (quote_id,))
    cursor.execute(
        """
        UPDATE planning_requests
        SET lifecycle_stage = 'IN_NEGOTIATION', status = 'Counter-Offer Requested',
            admin_agreed = 0, user_agreed = 0, terms_accepted = 0, final_quote_id = NULL
        WHERE id = ?
        """,
        (lead_id,),
    )

    target_text = f" (Target: ₹{payload.target_budget:,})" if payload.target_budget else ""
    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role="user",
        sender_name=current_user["name"],
        sender_email=current_user["email"],
        message_type="quote_revision",
        content=f"Requested negotiation on Revision #{q_row['revision_no']}{target_text}: {payload.note.strip()}",
        metadata={
            "counter_quote_id": quote_id,
            "revision_no": q_row["revision_no"],
            "target_budget": payload.target_budget,
            "note": payload.note.strip(),
        },
    )

    conn.commit()
    cursor.execute("SELECT * FROM quote_revisions WHERE id = ?", (quote_id,))
    updated_quote = serialize_quote(cursor.fetchone())
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(
        lead_id, "quote_updated", {"quote": updated_quote, "message": msg, "lead": updated_lead}
    )
    return {"success": True, "quote": updated_quote, "message": msg, "lead": updated_lead}


@router.post("/api/leads/{lead_id}/quotes/{quote_id}/propose-final")
async def propose_final_quote(
    lead_id: int,
    quote_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_admin(current_user)
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    if not lead_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Lead not found")

    cursor.execute("SELECT * FROM quote_revisions WHERE id = ? AND lead_id = ?", (quote_id, lead_id))
    q_row = cursor.fetchone()
    if not q_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Quote revision not found")

    cursor.execute("UPDATE quote_revisions SET is_final = 0 WHERE lead_id = ?", (lead_id,))
    cursor.execute(
        "UPDATE quote_revisions SET is_final = 1, status = 'final_proposed' WHERE id = ?",
        (quote_id,),
    )
    cursor.execute(
        """
        UPDATE planning_requests
        SET current_quote_id = ?, final_quote_id = ?, admin_agreed = 1, user_agreed = 0,
            terms_accepted = 0, estimated_total = ?, lifecycle_stage = 'QUOTE_SENT',
            status = 'Final Quote Proposed'
        WHERE id = ?
        """,
        (quote_id, quote_id, q_row["grand_total"], lead_id),
    )

    cursor.execute("SELECT * FROM quote_revisions WHERE id = ?", (quote_id,))
    quote = serialize_quote(cursor.fetchone())

    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role="system",
        sender_name="Udhbhava Lifecycle",
        sender_email=None,
        message_type="system_milestone",
        content=f"Admin proposed Revision #{quote['revision_no']} (₹{quote['grand_total']:,}) as the Final Quotation. Awaiting Host confirmation.",
        metadata={"milestone": "final_proposed", "quote": quote},
    )

    conn.commit()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(
        lead_id, "quote_updated", {"quote": quote, "message": msg, "lead": updated_lead}
    )
    return {"success": True, "quote": quote, "message": msg, "lead": updated_lead}


@router.post("/api/leads/{lead_id}/quotes/{quote_id}/agree")
async def user_agree_final_quote(
    lead_id: int,
    quote_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)
    if current_user["role"] != "user":
        raise HTTPException(status_code=403, detail="Only event host can accept the final quotation")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)

    cursor.execute("SELECT * FROM quote_revisions WHERE id = ? AND lead_id = ?", (quote_id, lead_id))
    q_row = cursor.fetchone()
    if not q_row or not q_row["is_final"] or not lead_row["admin_agreed"]:
        conn.close()
        raise HTTPException(status_code=400, detail="Admin must mark this quotation as Final before you can agree")

    cursor.execute("UPDATE quote_revisions SET status = 'agreed' WHERE id = ?", (quote_id,))
    cursor.execute(
        """
        UPDATE planning_requests
        SET final_quote_id = ?, user_agreed = 1, lifecycle_stage = 'FINAL_AGREED',
            status = 'Final Quote Agreed'
        WHERE id = ?
        """,
        (quote_id, lead_id),
    )
    cursor.execute("SELECT * FROM quote_revisions WHERE id = ?", (quote_id,))
    quote = serialize_quote(cursor.fetchone())

    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role="system",
        sender_name="Udhbhava Lifecycle",
        sender_email=None,
        message_type="system_milestone",
        content=f"Both parties agreed on Final Quotation Revision #{quote['revision_no']} (₹{quote['grand_total']:,}). Host can now accept Terms & Conditions to trigger OTP.",
        metadata={"milestone": "final_agreed", "quote": quote},
    )

    conn.commit()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(
        lead_id, "quote_agreed", {"quote": quote, "message": msg, "lead": updated_lead}
    )
    return {"success": True, "quote": quote, "message": msg, "lead": updated_lead}


# ==================== TERMS & CONDITIONS -> OTP -> FINAL INVOICE ====================

@router.post("/api/leads/{lead_id}/accept-terms")
async def accept_terms_and_generate_otp(
    lead_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)
    if current_user["role"] != "user":
        raise HTTPException(status_code=403, detail="Only event host can accept terms & generate invoice OTP")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)

    if not (lead_row["admin_agreed"] and lead_row["user_agreed"] and lead_row["final_quote_id"]):
        conn.close()
        raise HTTPException(status_code=400, detail="Both parties must agree on a Final Quotation first")

    if lead_row["lifecycle_stage"] == "INVOICE_GENERATED":
        conn.close()
        raise HTTPException(status_code=400, detail="Final invoice already generated")

    otp = str(random.randint(100000, 999999))
    accepted_at = now_iso()

    cursor.execute(
        """
        UPDATE planning_requests
        SET terms_accepted = 1, terms_accepted_at = ?,
            invoice_otp = ?, invoice_otp_created_at = ?,
            lifecycle_stage = 'OTP_SENT', status = 'OTP Verification Pending'
        WHERE id = ?
        """,
        (accepted_at, otp, accepted_at, lead_id),
    )

    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role="system",
        sender_name="Udhbhava Lifecycle",
        sender_email=None,
        message_type="system_milestone",
        content="Host accepted Udhbhava Terms & Conditions. A 6-digit invoice verification OTP has been dispatched to the Host.",
        metadata={"milestone": "terms_accepted_otp_sent", "terms_accepted_at": accepted_at},
    )

    conn.commit()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(
        lead_id, "terms_accepted", {"message": msg, "lead": updated_lead}
    )

    return {
        "success": True,
        "message": "Terms accepted. Enter your 6-digit verification OTP to generate your Final Invoice.",
        "masked_email": _mask_email(lead_row["contact_email"] or current_user["email"]),
        "otp_demo": otp,
        "lead": updated_lead,
        "timeline_message": msg,
    }


@router.post("/api/leads/{lead_id}/resend-invoice-otp")
async def resend_invoice_otp(
    lead_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)
    if current_user["role"] != "user":
        raise HTTPException(status_code=403, detail="Only event host can request invoice OTP")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)

    if not lead_row["terms_accepted"]:
        conn.close()
        raise HTTPException(status_code=400, detail="Terms & Conditions must be accepted first")
    if lead_row["lifecycle_stage"] == "INVOICE_GENERATED":
        conn.close()
        raise HTTPException(status_code=400, detail="Invoice already generated")

    otp = str(random.randint(100000, 999999))
    cursor.execute(
        "UPDATE planning_requests SET invoice_otp = ?, invoice_otp_created_at = ? WHERE id = ?",
        (otp, now_iso(), lead_id),
    )
    conn.commit()
    conn.close()

    return {
        "success": True,
        "message": "A new 6-digit confirmation OTP has been generated.",
        "otp_demo": otp,
    }


@router.post("/api/leads/{lead_id}/verify-invoice-otp")
async def verify_invoice_otp_and_create_invoice(
    lead_id: int,
    payload: InvoiceOTPVerifyRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)
    if current_user["role"] != "user":
        raise HTTPException(status_code=403, detail="Only event host can verify invoice OTP")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)

    if not lead_row["terms_accepted"] or not lead_row["invoice_otp"]:
        conn.close()
        raise HTTPException(status_code=400, detail="Accept Terms & Conditions to generate an OTP first")

    if lead_row["lifecycle_stage"] == "INVOICE_GENERATED":
        cursor.execute("SELECT * FROM invoices WHERE lead_id = ?", (lead_id,))
        existing_inv = cursor.fetchone()
        conn.close()
        return {"success": True, "invoice": serialize_invoice(existing_inv), "lead": serialize_lead(lead_row)}

    if payload.otp.strip() != str(lead_row["invoice_otp"]).strip():
        conn.close()
        raise HTTPException(status_code=400, detail="Invalid OTP code. Please enter the exact 6-digit verification code.")

    cursor.execute("SELECT * FROM quote_revisions WHERE id = ?", (lead_row["final_quote_id"],))
    quote_row = cursor.fetchone()
    if not quote_row:
        conn.close()
        raise HTTPException(status_code=400, detail="Finalized quote revision missing")

    verified_at = now_iso()
    inv_no = f"INV-UDH-2026-{random.randint(1000, 9999)}"
    cursor.execute("SELECT id FROM invoices WHERE invoice_number = ?", (inv_no,))
    while cursor.fetchone():
        inv_no = f"INV-UDH-2026-{random.randint(1000, 9999)}"
        cursor.execute("SELECT id FROM invoices WHERE invoice_number = ?", (inv_no,))

    cursor.execute(
        """
        INSERT INTO invoices (
            invoice_number, lead_id, quote_revision_id,
            client_name, client_email, client_phone,
            event_type, event_date, event_time,
            place_name, map_address, latitude, longitude, guest_count,
            items_json, subtotal, discount_amount, price_adjustment,
            tax_percent, tax_amount, grand_total,
            negotiation_rounds, terms_version, terms_accepted_at, otp_verified_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            inv_no,
            lead_id,
            quote_row["id"],
            lead_row["contact_name"],
            lead_row["contact_email"],
            lead_row["contact_phone"],
            lead_row["event_type"],
            lead_row["event_date"],
            lead_row["event_time"],
            lead_row["place_name"] or lead_row["venue_preference"],
            lead_row["map_address"] or lead_row["location"],
            lead_row["latitude"],
            lead_row["longitude"],
            lead_row["guest_count"],
            quote_row["items_json"],
            quote_row["subtotal"],
            quote_row["discount_amount"],
            quote_row["price_adjustment"],
            quote_row["tax_percent"],
            quote_row["tax_amount"],
            quote_row["grand_total"],
            lead_row["negotiation_rounds"] or quote_row["revision_no"],
            "UDHBHAVA-TC-2026-v1",
            lead_row["terms_accepted_at"],
            verified_at,
        ),
    )

    cursor.execute(
        """
        UPDATE planning_requests
        SET invoice_verified_at = ?, invoice_number = ?,
            lifecycle_stage = 'INVOICE_GENERATED', status = 'Invoice Generated'
        WHERE id = ?
        """,
        (verified_at, inv_no, lead_id),
    )

    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role="system",
        sender_name="Udhbhava Billing",
        sender_email=None,
        message_type="system_milestone",
        content=f"OTP verified! Official Final Invoice {inv_no} generated for ₹{quote_row['grand_total']:,}.",
        metadata={"milestone": "invoice_generated", "invoice_number": inv_no, "grand_total": quote_row["grand_total"]},
    )

    conn.commit()
    cursor.execute("SELECT * FROM invoices WHERE invoice_number = ?", (inv_no,))
    invoice = serialize_invoice(cursor.fetchone())
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(
        lead_id, "invoice_generated", {"invoice": invoice, "message": msg, "lead": updated_lead}
    )
    return {"success": True, "invoice": invoice, "message": msg, "lead": updated_lead}


@router.get("/api/invoices/{invoice_number}")
def get_invoice(invoice_number: str, current_user: Dict[str, Any] = Depends(get_current_user)):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM invoices WHERE invoice_number = ?", (invoice_number,))
    inv_row = cursor.fetchone()
    if not inv_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Invoice not found")

    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (inv_row["lead_id"],))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)
    conn.close()
    return serialize_invoice(inv_row)


@router.get("/api/invoices/{invoice_number}/pdf")
def download_invoice_pdf(invoice_number: str, current_user: Dict[str, Any] = Depends(get_current_user)):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM invoices WHERE invoice_number = ?", (invoice_number,))
    inv_row = cursor.fetchone()
    if not inv_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Invoice not found")

    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (inv_row["lead_id"],))
    lead_row = cursor.fetchone()
    _check_lead_access(lead_row, current_user)
    inv = serialize_invoice(inv_row)
    conn.close()

    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    # Header Band
    c.setFillColor(colors.HexColor("#110C09"))
    c.rect(0, height - 38 * mm, width, 38 * mm, fill=1, stroke=0)

    c.setFillColor(colors.HexColor("#FA5A0F"))
    c.setFont("Helvetica-Bold", 18)
    c.drawString(16 * mm, height - 18 * mm, "UDHBHAVA EVENT PRODUCTION")

    c.setFillColor(colors.HexColor("#E4B35A"))
    c.setFont("Helvetica", 9)
    c.drawString(16 * mm, height - 24 * mm, "OFFICIAL OTP-VERIFIED FINAL INVOICE & PRODUCTION ORDER")

    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 11)
    c.drawRightString(width - 16 * mm, height - 17 * mm, inv["invoice_number"])
    c.setFont("Helvetica", 8.5)
    c.drawRightString(width - 16 * mm, height - 23 * mm, f"Verified: {inv['otp_verified_at'] or inv['created_at']}")
    c.drawRightString(width - 16 * mm, height - 28 * mm, f"Negotiation Rounds: {inv['negotiation_rounds']}")

    # QR Code for invoice verification
    qr_payload = f"UDHBHAVA|{inv['invoice_number']}|{inv['client_email']}|INR {inv['grand_total']}|{inv['otp_verified_at']}"
    qr_img = qrcode.make(qr_payload)
    qr_buf = io.BytesIO()
    qr_img.save(qr_buf, format="PNG")
    qr_buf.seek(0)
    c.drawImage(ImageReader(qr_buf), width - 38 * mm, height - 70 * mm, 22 * mm, 22 * mm)

    # Client & Event Summary
    y = height - 48 * mm
    c.setFillColor(colors.HexColor("#1C1410"))
    c.setFont("Helvetica-Bold", 10)
    c.drawString(16 * mm, y, "BILLED TO HOST")
    c.drawString(95 * mm, y, "EVENT & OPENSTREETMAP LOCATION")

    c.setFont("Helvetica", 9)
    c.setFillColor(colors.HexColor("#57483E"))
    c.drawString(16 * mm, y - 6 * mm, f"Name: {inv['client_name']}")
    c.drawString(16 * mm, y - 11 * mm, f"Email: {inv['client_email']}")
    c.drawString(16 * mm, y - 16 * mm, f"Phone: {inv['client_phone']}")

    c.drawString(95 * mm, y - 6 * mm, f"Event: {str(inv['event_type']).upper()} · {inv['guest_count']} Guests")
    c.drawString(95 * mm, y - 11 * mm, f"Date & Time: {inv['event_date']} at {inv['event_time'] or 'TBD'}")
    c.drawString(95 * mm, y - 16 * mm, f"Place: {(inv['place_name'] or '')[:42]}")
    coords = (
        f"({inv['latitude']:.4f}, {inv['longitude']:.4f})"
        if inv["latitude"] is not None and inv["longitude"] is not None
        else ""
    )
    c.drawString(16 * mm, y - 24 * mm, f"Pinned Map Address: {(inv['map_address'] or '')[:78]} {coords}")

    # Table Header
    y = y - 34 * mm
    c.setFillColor(colors.HexColor("#F3EBE0"))
    c.rect(16 * mm, y - 6 * mm, width - 32 * mm, 8 * mm, fill=1, stroke=0)
    c.setFillColor(colors.HexColor("#1C1410"))
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(19 * mm, y - 3.5 * mm, "ITEM / PRODUCTION LINE")
    c.drawRightString(125 * mm, y - 3.5 * mm, "QTY")
    c.drawRightString(155 * mm, y - 3.5 * mm, "UNIT (INR)")
    c.drawRightString(width - 19 * mm, y - 3.5 * mm, "TOTAL (INR)")

    y -= 12 * mm
    c.setFont("Helvetica", 8.5)
    for item in inv["items"]:
        if y < 55 * mm:
            c.showPage()
            y = height - 25 * mm
        c.setFillColor(colors.HexColor("#1C1410"))
        c.drawString(19 * mm, y, f"{item['title'][:55]} ({item.get('category', 'Service')})")
        c.drawRightString(125 * mm, y, str(item["quantity"]))
        c.drawRightString(155 * mm, y, f"{item['unit_price']:,}")
        c.drawRightString(width - 19 * mm, y, f"{item['total']:,}")
        c.setStrokeColor(colors.HexColor("#E2D5C5"))
        c.line(16 * mm, y - 2.5 * mm, width - 16 * mm, y - 2.5 * mm)
        y -= 7 * mm

    # Totals block
    y -= 6 * mm
    c.setFont("Helvetica", 9)
    c.setFillColor(colors.HexColor("#57483E"))
    c.drawRightString(155 * mm, y, "Subtotal:")
    c.drawRightString(width - 19 * mm, y, f"INR {inv['subtotal']:,}")

    if inv["discount_amount"]:
        y -= 5.5 * mm
        c.setFillColor(colors.HexColor("#15803D"))
        c.drawRightString(155 * mm, y, "Admin Discount:")
        c.drawRightString(width - 19 * mm, y, f"- INR {inv['discount_amount']:,}")

    if inv["price_adjustment"]:
        y -= 5.5 * mm
        adj_label = "Price Increase:" if inv["price_adjustment"] > 0 else "Price Decrease:"
        c.setFillColor(colors.HexColor("#57483E"))
        c.drawRightString(155 * mm, y, adj_label)
        sign = "+" if inv["price_adjustment"] > 0 else "-"
        c.drawRightString(width - 19 * mm, y, f"{sign} INR {abs(inv['price_adjustment']):,}")

    y -= 5.5 * mm
    c.setFillColor(colors.HexColor("#57483E"))
    c.drawRightString(155 * mm, y, f"GST ({inv['tax_percent']}%):")
    c.drawRightString(width - 19 * mm, y, f"INR {inv['tax_amount']:,}")

    y -= 8 * mm
    c.setFillColor(colors.HexColor("#D94204"))
    c.setFont("Helvetica-Bold", 11)
    c.drawRightString(155 * mm, y, "FINAL GRAND TOTAL:")
    c.drawRightString(width - 19 * mm, y, f"INR {inv['grand_total']:,}")

    # Compliance Footer
    c.setFillColor(colors.HexColor("#877568"))
    c.setFont("Helvetica", 8)
    c.drawString(
        16 * mm,
        24 * mm,
        f"Terms & Conditions ({inv['terms_version']}) Accepted: {inv['terms_accepted_at']} | Client OTP Verified: {inv['otp_verified_at']}",
    )
    c.drawString(16 * mm, 18 * mm, "Issued through Udhbhava Event Production Platform — All quotations & orders verified digitally.")

    c.showPage()
    c.save()
    pdf_bytes = buffer.getvalue()
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{inv["invoice_number"]}.pdf"'},
    )


# ==================== SUPER ADMIN SILENT OVERSIGHT API (MONITOR-ONLY) ====================

@router.get("/api/oversight/dashboard")
def oversight_dashboard(current_user: Dict[str, Any] = Depends(get_current_user)):
    require_super_admin(current_user)
    conn = get_db()
    cursor = conn.cursor()

    # Collect EVERY registered user contact + lead contact + vendor contact
    contacts_map: Dict[str, Dict[str, Any]] = {}

    cursor.execute("SELECT id, name, email, phone, role, created_at FROM users WHERE role = 'user' ORDER BY id DESC")
    for u in cursor.fetchall():
        key = (u["email"] or "").strip().lower()
        contacts_map[key] = {
            "id": u["id"],
            "name": u["name"],
            "email": u["email"],
            "phone": u["phone"],
            "source": "Website Sign-In",
            "created_at": str(u["created_at"]),
            "leads_count": 0,
            "invoices_count": 0,
            "total_invoiced_value": 0,
            "latest_stage": "SIGNED_IN",
            "latest_event": None,
        }

    cursor.execute("SELECT * FROM planning_requests ORDER BY id DESC")
    lead_rows = cursor.fetchall()
    leads = []

    for r in lead_rows:
        lead = serialize_lead(r)
        cursor.execute(
            "SELECT * FROM quote_revisions WHERE lead_id = ? ORDER BY revision_no DESC LIMIT 1",
            (r["id"],),
        )
        lq = cursor.fetchone()
        lead["latest_quote"] = serialize_quote(lq) if lq else None

        cursor.execute("SELECT COUNT(*) FROM lead_messages WHERE lead_id = ?", (r["id"],))
        lead["messages_count"] = cursor.fetchone()[0]
        cursor.execute(
            "SELECT COUNT(*) FROM lead_messages WHERE lead_id = ? AND message_type = 'audio'",
            (r["id"],),
        )
        lead["recordings_count"] = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM lead_addons WHERE lead_id = ?", (r["id"],))
        lead["addons_count"] = cursor.fetchone()[0]

        leads.append(lead)

        email_key = (r["contact_email"] or "").strip().lower()
        if email_key not in contacts_map:
            contacts_map[email_key] = {
                "id": None,
                "name": r["contact_name"],
                "email": r["contact_email"],
                "phone": r["contact_phone"],
                "source": "Event Brief",
                "created_at": str(r["created_at"]),
                "leads_count": 0,
                "invoices_count": 0,
                "total_invoiced_value": 0,
                "latest_stage": lead["lifecycle_stage"],
                "latest_event": f"{lead['event_type']} · {lead['place_name'] or lead['location']}",
            }
        entry = contacts_map[email_key]
        entry["leads_count"] += 1
        if not entry["latest_event"]:
            entry["latest_event"] = f"{lead['event_type']} · {lead['place_name'] or lead['location']}"
        if entry["latest_stage"] == "SIGNED_IN":
            entry["latest_stage"] = lead["lifecycle_stage"]
        if r["contact_phone"] and (not entry["phone"] or entry["phone"] == "+91 98000 00000"):
            entry["phone"] = r["contact_phone"]
        if r["contact_name"] and entry["name"] == "Event Host":
            entry["name"] = r["contact_name"]

    cursor.execute("SELECT * FROM invoices ORDER BY id DESC")
    invoices = [serialize_invoice(r) for r in cursor.fetchall()]
    for inv in invoices:
        email_key = (inv["client_email"] or "").strip().lower()
        if email_key in contacts_map:
            contacts_map[email_key]["invoices_count"] += 1
            contacts_map[email_key]["total_invoiced_value"] += int(inv["grand_total"] or 0)
            contacts_map[email_key]["latest_stage"] = "INVOICE_GENERATED"

    cursor.execute("SELECT COUNT(*) FROM lead_messages")
    total_messages = cursor.fetchone()[0]
    cursor.execute("SELECT COUNT(*) FROM lead_messages WHERE message_type = 'audio'")
    total_recordings = cursor.fetchone()[0]
    cursor.execute("SELECT COALESCE(SUM(discount_amount), 0) FROM quote_revisions")
    total_discounts_offered = cursor.fetchone()[0]
    cursor.execute("SELECT COUNT(*) FROM vendor_applications")
    total_vendor_apps = cursor.fetchone()[0]

    conn.close()

    contacts_list = list(contacts_map.values())
    total_invoiced_revenue = sum(int(i["grand_total"] or 0) for i in invoices)

    return {
        "metrics": {
            "total_contacts": len(contacts_list),
            "total_leads": len(leads),
            "active_negotiations": sum(
                1 for l in leads if l["lifecycle_stage"] in ("IN_NEGOTIATION", "QUOTE_SENT", "FINAL_AGREED", "TERMS_ACCEPTED", "OTP_SENT")
            ),
            "invoices_generated": len(invoices),
            "total_invoiced_revenue": total_invoiced_revenue,
            "total_messages": total_messages,
            "total_recordings": total_recordings,
            "total_discounts_offered": total_discounts_offered,
            "total_vendor_apps": total_vendor_apps,
        },
        "contacts": contacts_list,
        "leads": leads,
        "invoices": invoices,
    }


@router.get("/api/oversight/contacts/export")
def export_oversight_contacts_csv(current_user: Dict[str, Any] = Depends(get_current_user)):
    data = oversight_dashboard(current_user=current_user)
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Name", "Email", "Phone", "Source", "Registered At", "Leads Count", "Invoices Count", "Total Invoiced INR", "Latest Stage", "Latest Event"])
    for c in data["contacts"]:
        writer.writerow([
            c["name"],
            c["email"],
            c["phone"],
            c["source"],
            c["created_at"],
            c["leads_count"],
            c["invoices_count"],
            c["total_invoiced_value"],
            c["latest_stage"],
            c["latest_event"] or "",
        ])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="udhbhava_contacts_registry.csv"'},
    )


# ==================== WEBSOCKET LIVE CHAT & WEBRTC CALL SIGNALING ====================

async def _handle_ws_chat_message(lead_id: int, user: Dict[str, Any], payload: Dict[str, Any]):
    content = (payload.get("content") or "").strip()
    if not content:
        return
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    if not lead_row:
        conn.close()
        return

    msg = _insert_message(
        cursor,
        lead_id=lead_id,
        sender_role=user["role"],
        sender_name=user["name"],
        sender_email=user["email"],
        message_type="text",
        content=content,
        metadata={"client_msg_id": payload.get("client_msg_id"), "transport": "websocket"},
    )
    if lead_row["lifecycle_stage"] == "NEW_LEAD":
        cursor.execute(
            "UPDATE planning_requests SET lifecycle_stage = 'IN_NEGOTIATION', status = 'In Negotiation' WHERE id = ?",
            (lead_id,),
        )
    conn.commit()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    updated_lead = serialize_lead(cursor.fetchone())
    conn.close()

    await ws_manager.broadcast_lead_event(lead_id, "new_message", {"message": msg, "lead": updated_lead})


async def _handle_call_signal(lead_id: int, user: Dict[str, Any], sig_type: str, payload: Dict[str, Any]):
    call_id = str(payload.get("call_id") or "").strip() or uuid.uuid4().hex[:12]
    target_role = "admin" if user["role"] == "user" else "user"

    if sig_type == "call_invite":
        media_type = "video" if payload.get("media_type") == "video" else "audio"
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
        lead_row = cursor.fetchone()
        if not lead_row:
            conn.close()
            return

        call_msg = _insert_message(
            cursor,
            lead_id=lead_id,
            sender_role=user["role"],
            sender_name=user["name"],
            sender_email=user["email"],
            message_type="inbuilt_call",
            content=f"Inbuilt {media_type.title()} Call · Ringing",
            metadata={
                "call_id": call_id,
                "media_type": media_type,
                "status": "ringing",
                "duration_seconds": 0,
            },
        )
        if lead_row["lifecycle_stage"] == "NEW_LEAD":
            cursor.execute(
                "UPDATE planning_requests SET lifecycle_stage = 'IN_NEGOTIATION', status = 'In Negotiation' WHERE id = ?",
                (lead_id,),
            )
        conn.commit()
        cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
        updated_lead = serialize_lead(cursor.fetchone())
        lead_ref = lead_row["reference_no"]
        lead_place = lead_row["place_name"] or lead_row["location"] or ""
        conn.close()

        ws_manager.active_calls[call_id] = {
            "call_id": call_id,
            "lead_id": lead_id,
            "media_type": media_type,
            "caller_role": user["role"],
            "caller_name": user["name"],
            "started_at": time.time(),
            "connected_at": None,
            "status": "ringing",
            "message_id": call_msg["id"],
        }

        await ws_manager.broadcast_lead_event(
            lead_id, "new_message", {"message": call_msg, "lead": updated_lead}
        )

        invite_pkt = {
            "type": "call_invite",
            "lead_id": lead_id,
            "data": {
                "call_id": call_id,
                "lead_id": lead_id,
                "reference_no": lead_ref,
                "place_name": lead_place,
                "media_type": media_type,
                "caller_role": user["role"],
                "caller_name": user["name"],
                "message_id": call_msg["id"],
            },
            "timestamp": now_iso(),
        }
        await ws_manager.send_to_lead_participants(lead_id, invite_pkt, target_role=target_role)
        if target_role == "admin":
            await ws_manager.send_to_admin_feed(invite_pkt)
        else:
            await ws_manager.send_to_lead_user_feed(lead_id, invite_pkt)

        await ws_manager.send_to_oversight(
            lead_id,
            {
                "type": "call_event",
                "lead_id": lead_id,
                "data": {**invite_pkt["data"], "status": "ringing"},
                "timestamp": now_iso(),
            },
        )
        return

    call_info = ws_manager.active_calls.get(call_id)
    media_type = (call_info["media_type"] if call_info else payload.get("media_type")) or "audio"
    msg_id = call_info["message_id"] if call_info else payload.get("message_id")

    if sig_type == "call_accept":
        if call_info:
            call_info["status"] = "connected"
            call_info["connected_at"] = time.time()

        updated_msg = None
        if msg_id:
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM lead_messages WHERE id = ?", (msg_id,))
            row = cursor.fetchone()
            if row:
                meta = json.loads(row["metadata_json"] or "{}")
                meta["status"] = "connected"
                cursor.execute(
                    "UPDATE lead_messages SET content = ?, metadata_json = ? WHERE id = ?",
                    (f"Inbuilt {media_type.title()} Call · Connected", json.dumps(meta), msg_id),
                )
                conn.commit()
                cursor.execute("SELECT * FROM lead_messages WHERE id = ?", (msg_id,))
                updated_msg = serialize_message(cursor.fetchone())
            conn.close()

        accept_pkt = {
            "type": "call_accept",
            "lead_id": lead_id,
            "data": {
                "call_id": call_id,
                "lead_id": lead_id,
                "media_type": media_type,
                "accepted_by_role": user["role"],
                "accepted_by_name": user["name"],
            },
            "timestamp": now_iso(),
        }
        await ws_manager.send_to_lead_participants(lead_id, accept_pkt)
        dismiss_pkt = {
            "type": "call_dismiss",
            "lead_id": lead_id,
            "data": {"call_id": call_id, "status": "connected"},
            "timestamp": now_iso(),
        }
        await ws_manager.send_to_admin_feed(dismiss_pkt)
        await ws_manager.send_to_lead_user_feed(lead_id, dismiss_pkt)

        if updated_msg:
            await ws_manager.broadcast_lead_event(lead_id, "message_updated", {"message": updated_msg})
        await ws_manager.send_to_oversight(
            lead_id,
            {
                "type": "call_event",
                "lead_id": lead_id,
                "data": {**accept_pkt["data"], "status": "connected"},
                "timestamp": now_iso(),
            },
        )
        return

    if sig_type in ("call_reject", "call_cancel", "call_end"):
        duration_seconds = 0
        if call_info and call_info.get("connected_at"):
            duration_seconds = max(1, int(round(time.time() - call_info["connected_at"])))

        if sig_type == "call_reject":
            final_status = "declined"
        elif sig_type == "call_cancel":
            final_status = "missed"
        else:
            final_status = "ended" if duration_seconds > 0 else "missed"

        if duration_seconds > 0:
            mins, secs = divmod(duration_seconds, 60)
            summary = f"Inbuilt {media_type.title()} Call · {mins:02d}:{secs:02d}"
        else:
            summary = f"Inbuilt {media_type.title()} Call · {final_status.title()}"

        updated_msg = None
        if msg_id:
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM lead_messages WHERE id = ?", (msg_id,))
            row = cursor.fetchone()
            if row:
                meta = json.loads(row["metadata_json"] or "{}")
                meta["status"] = final_status
                meta["duration_seconds"] = duration_seconds
                cursor.execute(
                    "UPDATE lead_messages SET content = ?, metadata_json = ? WHERE id = ?",
                    (summary, json.dumps(meta), msg_id),
                )
                conn.commit()
                cursor.execute("SELECT * FROM lead_messages WHERE id = ?", (msg_id,))
                updated_msg = serialize_message(cursor.fetchone())
            conn.close()

        ws_manager.active_calls.pop(call_id, None)

        end_pkt = {
            "type": sig_type,
            "lead_id": lead_id,
            "data": {
                "call_id": call_id,
                "lead_id": lead_id,
                "media_type": media_type,
                "status": final_status,
                "duration_seconds": duration_seconds,
                "by_role": user["role"],
                "by_name": user["name"],
            },
            "timestamp": now_iso(),
        }
        await ws_manager.send_to_lead_participants(lead_id, end_pkt)
        await ws_manager.send_to_admin_feed(end_pkt)
        await ws_manager.send_to_lead_user_feed(lead_id, end_pkt)
        if updated_msg:
            await ws_manager.broadcast_lead_event(lead_id, "message_updated", {"message": updated_msg})
        await ws_manager.send_to_oversight(
            lead_id,
            {
                "type": "call_event",
                "lead_id": lead_id,
                "data": end_pkt["data"],
                "timestamp": now_iso(),
            },
        )
        return

    if sig_type in ("rtc_offer", "rtc_answer", "rtc_ice_candidate"):
        relay_pkt = {
            "type": sig_type,
            "lead_id": lead_id,
            "data": {
                "call_id": call_id,
                "sdp": payload.get("sdp"),
                "candidate": payload.get("candidate"),
                "media_type": media_type,
                "from_role": user["role"],
                "from_name": user["name"],
            },
        }
        await ws_manager.send_to_lead_participants(lead_id, relay_pkt, target_role=target_role)


@router.post("/api/leads/{lead_id}/calls/signal")
async def rest_call_signal(
    lead_id: int,
    request: Request,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    conn.close()
    _check_lead_access(lead_row, current_user)

    body = await request.json()
    sig_type = body.get("type")
    if sig_type not in ("call_invite", "call_accept", "call_reject", "call_cancel", "call_end"):
        raise HTTPException(status_code=400, detail="Invalid call signal type")

    await _handle_call_signal(lead_id, current_user, sig_type, body)
    return {"success": True}


@router.websocket("/ws/leads/{lead_id}")
async def lead_websocket_endpoint(ws: WebSocket, lead_id: int, token: Optional[str] = Query(default=None)):
    user = get_user_from_token(token)
    if not user:
        await ws.close(code=4401)
        return

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (lead_id,))
    lead_row = cursor.fetchone()
    conn.close()

    try:
        _check_lead_access(lead_row, user)
    except HTTPException:
        await ws.close(code=4403)
        return

    if user["role"] == "super_admin":
        # Silent invisible observer mode: Admin and User never see Super Admin connected
        await ws_manager.connect_lead_watcher(lead_id, ws)
        try:
            while True:
                # Ignore any incoming payload; Super Admin cannot initiate over WS
                await ws.receive_text()
        except WebSocketDisconnect:
            ws_manager.disconnect_lead_watcher(lead_id, ws)
        return

    await ws_manager.connect_lead_participant(lead_id, ws, user)
    try:
        while True:
            raw = await ws.receive_text()
            try:
                msg = json.loads(raw)
                msg_type = msg.get("type")
                if msg_type == "typing":
                    await ws_manager.broadcast_typing(
                        lead_id, user["role"], user["name"], bool(msg.get("is_typing"))
                    )
                elif msg_type == "chat_message":
                    await _handle_ws_chat_message(lead_id, user, msg)
                elif msg_type in (
                    "call_invite",
                    "call_accept",
                    "call_reject",
                    "call_cancel",
                    "call_end",
                    "rtc_offer",
                    "rtc_answer",
                    "rtc_ice_candidate",
                ):
                    await _handle_call_signal(lead_id, user, msg_type, msg)
            except Exception:
                pass
    except WebSocketDisconnect:
        ws_manager.disconnect_lead_participant(lead_id, ws)
        await ws_manager.broadcast_presence(lead_id)


@router.websocket("/ws/user-feed")
async def user_feed_websocket(ws: WebSocket, token: Optional[str] = Query(default=None)):
    user = get_user_from_token(token)
    if not user or user["role"] != "user":
        await ws.close(code=4403)
        return
    await ws_manager.connect_user_feed(ws, user["id"], user["email"])
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect_user_feed(ws)


@router.websocket("/ws/admin-feed")
async def admin_feed_websocket(ws: WebSocket, token: Optional[str] = Query(default=None)):
    user = get_user_from_token(token)
    if not user or user["role"] != "admin":
        await ws.close(code=4403)
        return
    await ws_manager.connect_admin_feed(ws)
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect_admin_feed(ws)


@router.websocket("/ws/oversight")
async def oversight_feed_websocket(ws: WebSocket, token: Optional[str] = Query(default=None)):
    user = get_user_from_token(token)
    if not user or user["role"] != "super_admin":
        await ws.close(code=4403)
        return
    await ws_manager.connect_oversight_feed(ws)
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect_oversight_feed(ws)
