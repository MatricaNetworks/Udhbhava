import base64
import os
import sqlite3
import tempfile
import pytest
from fastapi.testclient import TestClient

import database
import main
import auth_utils
import lifecycle


@pytest.fixture()
def client(tmp_path, monkeypatch):
    test_db = str(tmp_path / "test_udhbhava.db")
    rec_dir = str(tmp_path / "recordings")
    os.makedirs(rec_dir, exist_ok=True)

    monkeypatch.setattr(database, "DB_PATH", test_db)
    monkeypatch.setattr(lifecycle, "RECORDINGS_DIR", rec_dir)
    # Reset WS manager per test
    lifecycle.ws_manager = lifecycle.ConnectionManager()
    main.ws_manager = lifecycle.ws_manager

    database.init_db()
    with TestClient(main.app) as c:
        yield c


def test_full_lead_lifecycle_negotiation_stealth_and_invoice(client):
    # 1. User Signup & OTP Verification
    signup_res = client.post(
        "/api/auth/signup",
        json={
            "name": "Priya Venkatesh",
            "email": "priya.test@example.com",
            "phone": "+91 99001 12233",
        },
    )
    assert signup_res.status_code == 200
    otp = signup_res.json()["otp_demo"]

    verify_res = client.post(
        "/api/auth/verify-otp",
        json={"email": "priya.test@example.com", "otp": otp},
    )
    assert verify_res.status_code == 200
    user_token = verify_res.json()["token"]
    user_headers = {"Authorization": f"Bearer {user_token}"}

    # Ensure unauthenticated request to leads fails
    assert client.get("/api/leads").status_code == 401

    # 2. Admin & Super Admin Staff Logins
    admin_login = client.post(
        "/api/auth/staff-login",
        json={"email": "admin@udhbhava.com", "password": "Admin@Udhbhava2026"},
    )
    assert admin_login.status_code == 200
    admin_token = admin_login.json()["token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    super_login = client.post(
        "/api/auth/staff-login",
        json={"email": "superadmin@udhbhava.com", "password": "Oversight@Udhbhava2026"},
    )
    assert super_login.status_code == 200
    super_token = super_login.json()["token"]
    super_headers = {"Authorization": f"Bearer {super_token}"}

    # Verify Admin cannot access Oversight endpoints
    assert client.get("/api/oversight/dashboard", headers=admin_headers).status_code == 403

    # Verify Super Admin cannot initiate planning request (read-only monitor)
    blocked_lead = client.post(
        "/api/planning-requests",
        headers=super_headers,
        json={
            "event_type": "wedding",
            "event_date": "2026-12-20",
            "event_time": "18:00",
            "place_name": "Palace Grounds",
            "map_address": "Palace Road, Bengaluru",
            "latitude": 12.9988,
            "longitude": 77.5921,
            "guest_count": 300,
        },
    )
    assert blocked_lead.status_code == 403

    # 3. User Creates Lead with Exact OpenStreetMap Location, Date, Time, Place, Members
    create_res = client.post(
        "/api/planning-requests",
        headers=user_headers,
        json={
            "event_type": "wedding",
            "event_date": "2026-12-22",
            "event_time": "19:00",
            "place_name": "The Grand Pavilion & Meadows",
            "map_address": "Sadashivnagar, Bengaluru, Karnataka 560080",
            "latitude": 13.0068,
            "longitude": 77.5813,
            "location": "Bengaluru",
            "guest_count": 420,
            "services_needed": ["venue", "decoration", "catering"],
            "special_notes": "South Indian banana leaf lunch + sunset lawn mandap",
        },
    )
    assert create_res.status_code == 200
    lead = create_res.json()["data"]
    lead_id = lead["id"]
    assert lead["lifecycle_stage"] == "NEW_LEAD"
    assert lead["latitude"] == 13.0068
    assert lead["guest_count"] == 420

    # 4. Stealth WebSocket Test: User + Admin + Silent Super Admin
    with client.websocket_connect(f"/ws/leads/{lead_id}?token={user_token}") as ws_user, \
         client.websocket_connect(f"/ws/leads/{lead_id}?token={admin_token}") as ws_admin, \
         client.websocket_connect(f"/ws/leads/{lead_id}?token={super_token}") as ws_super, \
         client.websocket_connect(f"/ws/oversight?token={super_token}") as ws_oversight:

        # Presence packets received by ws_user / ws_admin MUST NEVER include super_admin
        p1 = ws_user.receive_json()
        assert p1["type"] == "presence"
        p2 = ws_user.receive_json()
        assert p2["type"] == "presence"
        assert p2["data"]["participant_count"] == 2
        assert set(p2["data"]["online_roles"]) == {"user", "admin"}

        # Admin reads initial presence
        pa = ws_admin.receive_json()
        assert pa["type"] == "presence"
        assert "super_admin" not in pa["data"]["online_roles"]

        # Text message via REST
        msg_res = client.post(
            f"/api/leads/{lead_id}/messages",
            headers=user_headers,
            json={"message_type": "text", "content": "Hello, please share initial quote"},
        )
        assert msg_res.status_code == 200

        # User, Admin, and Silent Super Admin receive the live message
        ev_user = ws_user.receive_json()
        ev_admin = ws_admin.receive_json()
        ev_super = ws_super.receive_json()
        ev_over = ws_oversight.receive_json()
        assert ev_user["type"] == "new_message"
        assert ev_admin["type"] == "new_message"
        assert ev_super["type"] == "new_message"
        assert ev_over["type"] == "new_message"
        assert ev_super["data"]["message"]["content"] == "Hello, please share initial quote"

        # Text message sent DIRECTLY over live WebSocket
        ws_admin.send_json({"type": "chat_message", "content": "Live WS reply from Operations Desk"})
        ws_msg_user = ws_user.receive_json()
        ws_msg_admin = ws_admin.receive_json()
        ws_msg_super = ws_super.receive_json()
        ws_msg_over = ws_oversight.receive_json()
        assert ws_msg_user["type"] == "new_message"
        assert ws_msg_user["data"]["message"]["content"] == "Live WS reply from Operations Desk"
        assert ws_msg_admin["data"]["message"]["content"] == "Live WS reply from Operations Desk"
        assert ws_msg_super["data"]["message"]["content"] == "Live WS reply from Operations Desk"
        assert ws_msg_over["type"] == "new_message"

        # Super Admin attempting to send chat or call invite over WS must be silently ignored
        ws_super.send_json({"type": "chat_message", "content": "Invisible leak attempt"})
        ws_super.send_json({"type": "call_invite", "call_id": "badcall", "media_type": "audio"})

        # Inbuilt WebRTC Video Call Signaling over Live WebSocket
        ws_user.send_json({"type": "call_invite", "call_id": "call_vid_01", "media_type": "video"})
        # Room receives new_message (call card) + admin receives call_invite + oversight receives call_event
        u_call_msg = ws_user.receive_json()
        assert u_call_msg["type"] == "new_message"
        assert u_call_msg["data"]["message"]["message_type"] == "inbuilt_call"

        a_pkt1 = ws_admin.receive_json()
        a_pkt2 = ws_admin.receive_json()
        assert {a_pkt1["type"], a_pkt2["type"]} == {"new_message", "call_invite"}

        s_pkt1 = ws_super.receive_json()
        s_pkt2 = ws_super.receive_json()
        assert {s_pkt1["type"], s_pkt2["type"]} == {"new_message", "call_event"}
        _ = ws_oversight.receive_json()
        _ = ws_oversight.receive_json()

        # Admin accepts call -> WebRTC SDP offer/answer/ICE relay
        ws_admin.send_json({"type": "call_accept", "call_id": "call_vid_01", "media_type": "video"})
        u_acc = ws_user.receive_json()
        u_upd = ws_user.receive_json()
        assert {u_acc["type"], u_upd["type"]} == {"call_accept", "message_updated"}

        a_acc = ws_admin.receive_json()
        a_upd = ws_admin.receive_json()
        assert {a_acc["type"], a_upd["type"]} == {"call_accept", "message_updated"}

        _ = ws_super.receive_json()
        _ = ws_super.receive_json()
        _ = ws_oversight.receive_json()
        _ = ws_oversight.receive_json()

        ws_user.send_json({"type": "rtc_offer", "call_id": "call_vid_01", "sdp": {"type": "offer", "sdp": "fake-sdp"}})
        offer_for_admin = ws_admin.receive_json()
        assert offer_for_admin["type"] == "rtc_offer"
        assert offer_for_admin["data"]["sdp"]["sdp"] == "fake-sdp"

        ws_admin.send_json({"type": "rtc_answer", "call_id": "call_vid_01", "sdp": {"type": "answer", "sdp": "fake-ans"}})
        ans_for_user = ws_user.receive_json()
        assert ans_for_user["type"] == "rtc_answer"

        ws_user.send_json({"type": "rtc_ice_candidate", "call_id": "call_vid_01", "candidate": {"candidate": "ice1"}})
        ice_for_admin = ws_admin.receive_json()
        assert ice_for_admin["type"] == "rtc_ice_candidate"

        ws_user.send_json({"type": "call_end", "call_id": "call_vid_01", "media_type": "video"})
        u_end1 = ws_user.receive_json()
        u_end2 = ws_user.receive_json()
        assert {u_end1["type"], u_end2["type"]} == {"call_end", "message_updated"}
        a_end1 = ws_admin.receive_json()
        a_end2 = ws_admin.receive_json()
        assert {a_end1["type"], a_end2["type"]} == {"call_end", "message_updated"}
        s_end1 = ws_super.receive_json()
        s_end2 = ws_super.receive_json()
        assert {s_end1["type"], s_end2["type"]} == {"message_updated", "call_event"}
        _ = ws_oversight.receive_json()
        _ = ws_oversight.receive_json()

    # Verify Super Admin cannot post messages, recordings, or add-ons via REST
    assert (
        client.post(
            f"/api/leads/{lead_id}/messages",
            headers=super_headers,
            json={"message_type": "text", "content": "Sneaky message"},
        ).status_code
        == 403
    )

    # 5. Chat Box Special Features: Callback Request & Audio Recording
    cb_res = client.post(
        f"/api/leads/{lead_id}/messages",
        headers=user_headers,
        json={
            "message_type": "callback_request",
            "content": "Please call regarding stage dimensions",
            "metadata": {"preferred_time": "Today 6:00 PM"},
        },
    )
    assert cb_res.status_code == 200
    cb_id = cb_res.json()["message"]["id"]

    assert (
        client.patch(
            f"/api/leads/{lead_id}/messages/{cb_id}",
            headers=admin_headers,
            json={"callback_status": "scheduled"},
        ).status_code
        == 200
    )

    fake_audio = base64.b64encode(b"RIFF\x00\x00\x00\x00WAVEfmt ").decode("ascii")
    rec_res = client.post(
        f"/api/leads/{lead_id}/recordings",
        headers=user_headers,
        json={"audio_base64": fake_audio, "mime_type": "audio/wav", "duration": 4.2},
    )
    assert rec_res.status_code == 200
    audio_url = rec_res.json()["message"]["audio_url"]
    assert client.get(audio_url).status_code == 200

    # 6. Add-ons from Both Sides + 4 Rounds of Quote Negotiation (Discounts + Increase + Decrease)
    user_addon = client.post(
        f"/api/leads/{lead_id}/addons",
        headers=user_headers,
        json={"title": "Drone 4K Flight", "proposed_price": 20000},
    )
    assert user_addon.status_code == 200
    user_addon_id = user_addon.json()["addon"]["id"]

    # Admin approves user's add-on
    assert (
        client.patch(
            f"/api/leads/{lead_id}/addons/{user_addon_id}",
            headers=admin_headers,
            json={"action": "approve", "adjusted_price": 18000},
        ).status_code
        == 200
    )

    admin_addon = client.post(
        f"/api/leads/{lead_id}/addons",
        headers=admin_headers,
        json={"title": "Cold Spark Fountains", "proposed_price": 15000},
    )
    assert admin_addon.status_code == 200
    admin_addon_id = admin_addon.json()["addon"]["id"]

    # User approves admin's add-on
    assert (
        client.patch(
            f"/api/leads/{lead_id}/addons/{admin_addon_id}",
            headers=user_headers,
            json={"action": "approve"},
        ).status_code
        == 200
    )

    base_items = [
        {"title": "Venue Pavilion", "category": "Venue", "quantity": 1, "unit_price": 200000},
        {"title": "Drone 4K Flight", "category": "Add-on", "quantity": 1, "unit_price": 18000},
        {"title": "Cold Spark Fountains", "category": "Add-on", "quantity": 1, "unit_price": 15000},
    ]

    # Round 1
    q1 = client.post(
        f"/api/leads/{lead_id}/quotes",
        headers=admin_headers,
        json={"items": base_items, "discount_type": "flat", "discount_value": 0, "price_adjustment": 0, "is_final": False},
    )
    assert q1.status_code == 200
    q1_id = q1.json()["quote"]["id"]
    assert client.post(
        f"/api/leads/{lead_id}/quotes/{q1_id}/counter",
        headers=user_headers,
        json={"note": "Can we apply a 10% loyalty discount?", "target_budget": 240000},
    ).status_code == 200

    # Round 2 (10% discount + price increase)
    q2 = client.post(
        f"/api/leads/{lead_id}/quotes",
        headers=admin_headers,
        json={
            "items": base_items,
            "discount_type": "percent",
            "discount_value": 10,
            "price_adjustment": 12000,
            "adjustment_reason": "Peak December rigging crew",
            "is_final": False,
        },
    )
    assert q2.status_code == 200
    q2_id = q2.json()["quote"]["id"]
    assert client.post(
        f"/api/leads/{lead_id}/quotes/{q2_id}/counter",
        headers=user_headers,
        json={"note": "Please waive extra rigging surge and give final best price"},
    ).status_code == 200

    # Round 3 (Price decrease + Final Quotation)
    q3 = client.post(
        f"/api/leads/{lead_id}/quotes",
        headers=admin_headers,
        json={
            "items": base_items,
            "discount_type": "flat",
            "discount_value": 25000,
            "price_adjustment": -8000,
            "adjustment_reason": "Goodwill final closing adjustment",
            "tax_percent": 18,
            "notes": "Final agreed production order",
            "is_final": True,
        },
    )
    assert q3.status_code == 200
    q3_data = q3.json()["quote"]
    assert q3_data["is_final"] is True
    assert q3_data["subtotal"] == 233000
    assert q3_data["discount_amount"] == 25000
    assert q3_data["price_adjustment"] == -8000
    # Taxable = 233000 - 25000 - 8000 = 200000; 18% GST = 36000; Grand Total = 236000
    assert q3_data["grand_total"] == 236000

    # User agrees to Final Quote
    agree_res = client.post(
        f"/api/leads/{lead_id}/quotes/{q3_data['id']}/agree",
        headers=user_headers,
    )
    assert agree_res.status_code == 200
    assert agree_res.json()["lead"]["lifecycle_stage"] == "FINAL_AGREED"

    # 7. Terms & Conditions -> OTP -> Verify OTP -> Final Invoice & PDF
    terms_res = client.post(f"/api/leads/{lead_id}/accept-terms", headers=user_headers)
    assert terms_res.status_code == 200
    inv_otp = terms_res.json()["otp_demo"]

    # Wrong OTP must fail
    bad_otp = client.post(
        f"/api/leads/{lead_id}/verify-invoice-otp",
        headers=user_headers,
        json={"otp": "000000"},
    )
    assert bad_otp.status_code == 400

    # Correct OTP generates Final Invoice
    inv_res = client.post(
        f"/api/leads/{lead_id}/verify-invoice-otp",
        headers=user_headers,
        json={"otp": inv_otp},
    )
    assert inv_res.status_code == 200
    invoice = inv_res.json()["invoice"]
    assert invoice["invoice_number"].startswith("INV-UDH-2026-")
    assert invoice["grand_total"] == 236000

    # Download PDF Invoice
    pdf_res = client.get(f"/api/invoices/{invoice['invoice_number']}/pdf", headers=user_headers)
    assert pdf_res.status_code == 200
    assert pdf_res.headers["content-type"] == "application/pdf"
    assert pdf_res.content.startswith(b"%PDF")

    # 8. Super Admin Contact Vault & Surveillance Dashboard Check
    dash_res = client.get("/api/oversight/dashboard", headers=super_headers)
    assert dash_res.status_code == 200
    dash = dash_res.json()
    assert dash["metrics"]["total_contacts"] >= 1
    assert dash["metrics"]["invoices_generated"] == 1
    assert dash["metrics"]["total_invoiced_revenue"] == 236000
    priya_contact = next(c for c in dash["contacts"] if c["email"] == "priya.test@example.com")
    assert priya_contact["phone"] == "+91 99001 12233"
    assert priya_contact["invoices_count"] == 1

    csv_res = client.get("/api/oversight/contacts/export", headers=super_headers)
    assert csv_res.status_code == 200
    assert "priya.test@example.com" in csv_res.text
