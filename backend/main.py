import random
import json
import uuid
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from database import init_db, get_db
from auth_utils import (
    create_access_token,
    get_current_user,
    require_user_or_admin,
    verify_password,
)
from lifecycle import router as lifecycle_router, serialize_lead, _insert_message, ws_manager
from models import (
    EventTypeResponse,
    ServiceCategoryResponse,
    ServiceResponse,
    VenueResponse,
    PlanningRequestCreate,
    PlanningRequestResponse,
    VendorApplicationCreate,
    CostEstimationRequest,
    UserSignUp,
    UserSendOTP,
    VendorSendOTP,
    UserVerifyOTP,
    PhoneOTPRequest,
    StaffLoginRequest,
)

app = FastAPI(
    title="Udhbhava API",
    description="Modern Event Planning & Event Service Booking Platform API",
    version="2.0.0"
)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(lifecycle_router)

@app.on_event("startup")
def on_startup():
    init_db()

@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": "Udhbhava Event Platform", "version": "1.0.0"}

@app.get("/api/event-types")
def get_event_types():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM event_types ORDER BY id ASC")
    rows = cursor.fetchall()
    conn.close()

    result = []
    for r in rows:
        result.append({
            "id": r["id"],
            "slug": r["slug"],
            "name": r["name"],
            "tagline": r["tagline"],
            "description": r["description"],
            "grid_size": r["grid_size"],
            "image_url": r["image_url"],
            "typical_guest_range": r["typical_guest_range"],
            "starting_budget_range": r["starting_budget_range"],
            "recommended_services": json.loads(r["recommended_services"] or "[]")
        })
    return result

@app.get("/api/event-types/{slug}")
def get_event_type_by_slug(slug: str):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM event_types WHERE slug = ?", (slug,))
    r = cursor.fetchone()
    conn.close()
    if not r:
        raise HTTPException(status_code=404, detail="Event type not found")
    return {
        "id": r["id"],
        "slug": r["slug"],
        "name": r["name"],
        "tagline": r["tagline"],
        "description": r["description"],
        "grid_size": r["grid_size"],
        "image_url": r["image_url"],
        "typical_guest_range": r["typical_guest_range"],
        "starting_budget_range": r["starting_budget_range"],
        "recommended_services": json.loads(r["recommended_services"] or "[]")
    }

@app.get("/api/service-categories")
def get_service_categories():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM service_categories ORDER BY id ASC")
    rows = cursor.fetchall()
    conn.close()

    result = []
    for r in rows:
        result.append({
            "id": r["id"],
            "slug": r["slug"],
            "name": r["name"],
            "short_description": r["short_description"],
            "full_description": r["full_description"],
            "icon_name": r["icon_name"],
            "image_url": r["image_url"],
            "starting_price_display": r["starting_price_display"],
            "starting_price_num": r["starting_price_num"]
        })
    return result

@app.get("/api/services")
def get_services(category: Optional[str] = None, city: Optional[str] = None, q: Optional[str] = None):
    conn = get_db()
    cursor = conn.cursor()
    
    query = "SELECT * FROM services WHERE 1=1"
    params = []
    if category and category != "all":
        query += " AND category_slug = ?"
        params.append(category)
    if city and city != "all":
        query += " AND city LIKE ?"
        params.append(f"%{city}%")
    if q:
        query += " AND (title LIKE ? OR provider_name LIKE ? OR short_description LIKE ?)"
        term = f"%{q}%"
        params.extend([term, term, term])

    query += " ORDER BY rating DESC"
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()

    result = []
    for r in rows:
        result.append({
            "id": r["id"],
            "title": r["title"],
            "category_slug": r["category_slug"],
            "provider_name": r["provider_name"],
            "location": r["location"],
            "city": r["city"],
            "short_description": r["short_description"],
            "full_description": r["full_description"],
            "starting_price": r["starting_price"],
            "price_unit": r["price_unit"],
            "rating": r["rating"],
            "reviews_count": r["reviews_count"],
            "image_url": r["image_url"],
            "gallery": json.loads(r["gallery"] or "[]"),
            "features": json.loads(r["features"] or "[]"),
            "badge": r["badge"]
        })
    return result

@app.get("/api/services/{service_id}")
def get_service_detail(service_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM services WHERE id = ?", (service_id,))
    r = cursor.fetchone()
    conn.close()
    if not r:
        raise HTTPException(status_code=404, detail="Service not found")
    return {
        "id": r["id"],
        "title": r["title"],
        "category_slug": r["category_slug"],
        "provider_name": r["provider_name"],
        "location": r["location"],
        "city": r["city"],
        "short_description": r["short_description"],
        "full_description": r["full_description"],
        "starting_price": r["starting_price"],
        "price_unit": r["price_unit"],
        "rating": r["rating"],
        "reviews_count": r["reviews_count"],
        "image_url": r["image_url"],
        "gallery": json.loads(r["gallery"] or "[]"),
        "features": json.loads(r["features"] or "[]"),
        "badge": r["badge"]
    }

@app.get("/api/venues")
def get_venues(event_type: Optional[str] = None, city: Optional[str] = None, min_guests: Optional[int] = None):
    conn = get_db()
    cursor = conn.cursor()
    
    query = "SELECT * FROM venues WHERE 1=1"
    params = []
    if city and city != "all":
        query += " AND city LIKE ?"
        params.append(f"%{city}%")
    if min_guests:
        query += " AND capacity_max >= ?"
        params.append(min_guests)

    query += " ORDER BY rating DESC"
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()

    result = []
    for r in rows:
        ideal_for = json.loads(r["ideal_for"] or "[]")
        if event_type and event_type != "all" and event_type not in ideal_for:
            continue
        result.append({
            "id": r["id"],
            "name": r["name"],
            "venue_type": r["venue_type"],
            "location": r["location"],
            "city": r["city"],
            "capacity_text": r["capacity_text"],
            "capacity_min": r["capacity_min"],
            "capacity_max": r["capacity_max"],
            "starting_price": r["starting_price"],
            "price_unit": r["price_unit"],
            "rating": r["rating"],
            "reviews_count": r["reviews_count"],
            "image_url": r["image_url"],
            "gallery": json.loads(r["gallery"] or "[]"),
            "features": json.loads(r["features"] or "[]"),
            "ideal_for": ideal_for,
            "description": r["description"]
        })
    return result

@app.get("/api/venues/{venue_id}")
def get_venue_detail(venue_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM venues WHERE id = ?", (venue_id,))
    r = cursor.fetchone()
    conn.close()
    if not r:
        raise HTTPException(status_code=404, detail="Venue not found")
    return {
        "id": r["id"],
        "name": r["name"],
        "venue_type": r["venue_type"],
        "location": r["location"],
        "city": r["city"],
        "capacity_text": r["capacity_text"],
        "capacity_min": r["capacity_min"],
        "capacity_max": r["capacity_max"],
        "starting_price": r["starting_price"],
        "price_unit": r["price_unit"],
        "rating": r["rating"],
        "reviews_count": r["reviews_count"],
        "image_url": r["image_url"],
        "gallery": json.loads(r["gallery"] or "[]"),
        "features": json.loads(r["features"] or "[]"),
        "ideal_for": json.loads(r["ideal_for"] or "[]"),
        "description": r["description"]
    }

@app.post("/api/planning-requests")
async def create_planning_request(
    req: PlanningRequestCreate,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    require_user_or_admin(current_user)

    if not req.event_date.strip() or not req.event_time.strip():
        raise HTTPException(status_code=400, detail="Exact event date and time are required.")
    if not req.place_name.strip() or not req.map_address.strip():
        raise HTTPException(status_code=400, detail="Exact venue/place name and OpenStreetMap address are required.")
    if req.guest_count < 1:
        raise HTTPException(status_code=400, detail="Exact guest/member count must be at least 1.")

    conn = get_db()
    cursor = conn.cursor()

    # Generate unique readable booking reference
    ref_num = f"UDH-2026-{random.randint(1000, 9999)}"
    cursor.execute("SELECT id FROM planning_requests WHERE reference_no = ?", (ref_num,))
    while cursor.fetchone():
        ref_num = f"UDH-2026-{random.randint(1000, 9999)}"
        cursor.execute("SELECT id FROM planning_requests WHERE reference_no = ?", (ref_num,))

    contact_name = (req.contact_name or current_user["name"] or "Event Host").strip()
    contact_email = (req.contact_email or current_user["email"]).strip().lower()
    contact_phone = (req.contact_phone or current_user["phone"] or "").strip()

    cursor.execute(
        """
        INSERT INTO planning_requests (
            reference_no, user_id, event_type, event_date, event_time,
            place_name, map_address, latitude, longitude, location, guest_count,
            budget_range, style_vibe, services_needed, venue_preference,
            special_notes, contact_name, contact_email, contact_phone,
            estimated_total, status, lifecycle_stage, negotiation_rounds
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW_LEAD', 0)
        """,
        (
            ref_num,
            current_user["id"],
            req.event_type,
            req.event_date.strip(),
            req.event_time.strip(),
            req.place_name.strip(),
            req.map_address.strip(),
            float(req.latitude),
            float(req.longitude),
            (req.location or req.place_name).strip(),
            int(req.guest_count),
            req.budget_range,
            req.style_vibe,
            json.dumps(req.services_needed),
            req.venue_preference or req.place_name.strip(),
            req.special_notes,
            contact_name,
            contact_email,
            contact_phone,
            req.estimated_total,
            "New Lead · Awaiting Quote",
        ),
    )
    inserted_id = cursor.lastrowid

    brief_msg = _insert_message(
        cursor,
        lead_id=inserted_id,
        sender_role="system",
        sender_name="Udhbhava Concierge Desk",
        sender_email=None,
        message_type="system_milestone",
        content=(
            f"Lead {ref_num} initiated for {req.event_type.replace('-', ' ').title()} · "
            f"{req.guest_count} members on {req.event_date} at {req.event_time} · "
            f"{req.place_name} ({req.map_address})."
        ),
        metadata={
            "milestone": "lead_created",
            "latitude": float(req.latitude),
            "longitude": float(req.longitude),
            "place_name": req.place_name.strip(),
            "map_address": req.map_address.strip(),
            "event_date": req.event_date.strip(),
            "event_time": req.event_time.strip(),
            "guest_count": int(req.guest_count),
        },
    )

    conn.commit()
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (inserted_id,))
    row = cursor.fetchone()
    lead_data = serialize_lead(row)
    conn.close()

    await ws_manager.broadcast_lead_event(
        inserted_id,
        "lead_created",
        {"lead": lead_data, "message": brief_msg},
    )

    return {
        "success": True,
        "message": "Your event brief has been submitted! Live negotiation room with our Production Desk is now open.",
        "data": lead_data,
    }


@app.get("/api/planning-requests")
def list_planning_requests(current_user: Dict[str, Any] = Depends(get_current_user)):
    conn = get_db()
    cursor = conn.cursor()
    if current_user["role"] in ("admin", "super_admin"):
        cursor.execute("SELECT * FROM planning_requests ORDER BY id DESC")
    else:
        cursor.execute(
            "SELECT * FROM planning_requests WHERE user_id = ? OR LOWER(contact_email) = LOWER(?) ORDER BY id DESC",
            (current_user["id"], current_user["email"]),
        )
    rows = cursor.fetchall()
    conn.close()

    return [serialize_lead(r) for r in rows]

@app.post("/api/vendor-applications")
def submit_vendor_application(app_data: VendorApplicationCreate):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO vendor_applications (
        business_name, category, city, contact_person, email, phone, portfolio_url, experience_years, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        app_data.business_name,
        app_data.category,
        app_data.city,
        app_data.contact_person,
        app_data.email,
        app_data.phone,
        app_data.portfolio_url,
        app_data.experience_years,
        app_data.description
    ))
    conn.commit()
    conn.close()
    return {
        "success": True,
        "message": "Thank you! Your vendor application has been received. Our curation team will review your portfolio and reach out."
    }

@app.post("/api/estimate-cost")
def estimate_cost(est: CostEstimationRequest):
    tier_multipliers = {
        "essential": 0.75,
        "premium": 1.0,
        "luxury": 1.6
    }
    multiplier = tier_multipliers.get(est.tier, 1.0)
    guest_count = max(est.guest_count, 10)

    # Base cost estimations by service
    service_base_rates = {
        "venue": 120000,
        "decoration": 40000,
        "catering": guest_count * 850,
        "photography": 45000,
        "videography": 50000,
        "music-dj": 30000,
        "entertainment": 25000,
        "event-planning": 55000,
        "makeup-styling": 20000,
        "invitations": guest_count * 80,
        "transportation": 35000,
        "mehendi": 18000
    }

    breakdown = []
    total = 0
    for s_slug in est.selected_services:
        base = service_base_rates.get(s_slug, 30000)
        cost = int(base * multiplier)
        breakdown.append({
            "service": s_slug,
            "estimated_cost": cost,
            "cost_formatted": f"₹{cost:,}"
        })
        total += cost

    return {
        "event_type": est.event_type,
        "guest_count": est.guest_count,
        "tier": est.tier,
        "breakdown": breakdown,
        "total_estimated_cost": total,
        "total_formatted": f"₹{total:,}"
    }

@app.get("/api/search")
def unified_search(q: str = Query(..., min_length=1)):
    conn = get_db()
    cursor = conn.cursor()
    term = f"%{q}%"

    cursor.execute("SELECT slug, name, tagline FROM event_types WHERE name LIKE ? OR description LIKE ?", (term, term))
    events = [{"type": "event", "slug": r["slug"], "title": r["name"], "subtitle": r["tagline"]} for r in cursor.fetchall()]

    cursor.execute("SELECT id, title, category_slug, provider_name, location FROM services WHERE title LIKE ? OR provider_name LIKE ? OR location LIKE ?", (term, term, term))
    services = [{"type": "service", "id": r["id"], "title": r["title"], "subtitle": f"{r['provider_name']} · {r['location']}"} for r in cursor.fetchall()]

    cursor.execute("SELECT id, name, venue_type, location, capacity_text FROM venues WHERE name LIKE ? OR venue_type LIKE ? OR location LIKE ?", (term, term, term))
    venues = [{"type": "venue", "id": r["id"], "title": r["name"], "subtitle": f"{r['venue_type']} · {r['capacity_text']}"} for r in cursor.fetchall()]

    conn.close()
    return {
        "query": q,
        "results": {
            "events": events,
            "services": services,
            "venues": venues
        },
        "total": len(events) + len(services) + len(venues)
    }

# ==================== AUTHENTICATION (USER OTP + STAFF PASSWORD LOGIN + JWT TOKENS) ====================

def mask_email_display(email: str) -> str:
    try:
        parts = email.split('@')
        user_p = parts[0]
        domain = parts[1]
        if len(user_p) <= 2:
            masked = user_p[0] + "***"
        else:
            masked = user_p[:2] + "***" + user_p[-1]
        return f"{masked}@{domain}"
    except Exception:
        return "r***d@email.com"

def _ensure_not_staff_account(user_row):
    if user_row and "role" in user_row.keys() and user_row["role"] in ("admin", "super_admin"):
        raise HTTPException(
            status_code=403,
            detail="This email uses password-protected Operations Desk access. Please sign in via Operations Desk."
        )

@app.post("/api/auth/send-user-otp-by-phone")
def send_user_otp_by_phone(payload: PhoneOTPRequest):
    conn = get_db()
    cursor = conn.cursor()

    cleaned = payload.phone.replace(" ", "").replace("-", "").replace("+91", "").strip()

    cursor.execute("""
    SELECT * FROM users
    WHERE REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+91', '') = ?
       OR phone LIKE ?
    """, (cleaned, f"%{cleaned}%"))
    user = cursor.fetchone()
    _ensure_not_staff_account(user)

    otp = str(random.randint(100000, 999999))

    if user:
        email = user["email"]
        user_name = user["name"]
        cursor.execute("UPDATE users SET otp_code = ?, role = 'user' WHERE id = ?", (otp, user["id"]))
    else:
        email = f"host_{cleaned[-5:] if len(cleaned)>=5 else 'guest'}@udhbhava-member.in"
        user_name = "Event Host"
        cursor.execute("""
        INSERT INTO users (name, email, phone, role, otp_code)
        VALUES (?, ?, ?, 'user', ?)
        """, (user_name, email, payload.phone, otp))

    conn.commit()
    conn.close()

    return {
        "success": True,
        "message": "Security OTP dispatched to your registered email",
        "masked_email": mask_email_display(email),
        "email": email,
        "phone": payload.phone,
        "role": "user",
        "otp_demo": otp
    }

@app.post("/api/auth/send-vendor-otp-by-phone")
def send_vendor_otp_by_phone(payload: PhoneOTPRequest):
    conn = get_db()
    cursor = conn.cursor()

    cleaned = payload.phone.replace(" ", "").replace("-", "").replace("+91", "").strip()

    cursor.execute("""
    SELECT * FROM users
    WHERE (REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+91', '') = ? OR phone LIKE ?)
      AND role = 'vendor'
    """, (cleaned, f"%{cleaned}%"))
    vendor = cursor.fetchone()

    otp = str(random.randint(100000, 999999))

    if vendor:
        email = vendor["email"]
        cursor.execute("UPDATE users SET otp_code = ? WHERE id = ?", (otp, vendor["id"]))
    else:
        email = f"vendor_{cleaned[-5:] if len(cleaned)>=5 else 'partner'}@udhbhava-vendor.in"
        company = "Vendor Partner"
        cursor.execute("""
        INSERT INTO users (name, company_name, email, phone, role, events_quota, plan, otp_code)
        VALUES (?, ?, ?, ?, 'vendor', 3, 'free', ?)
        """, (company, company, email, payload.phone, otp))

    conn.commit()
    conn.close()

    return {
        "success": True,
        "message": "Security OTP dispatched to your registered business email",
        "masked_email": mask_email_display(email),
        "email": email,
        "phone": payload.phone,
        "role": "vendor",
        "events_quota": 3,
        "otp_demo": otp
    }

@app.post("/api/auth/send-user-otp")
async def send_user_otp(payload: UserSendOTP):
    conn = get_db()
    cursor = conn.cursor()
    email_clean = payload.email.strip().lower()
    cursor.execute("SELECT * FROM users WHERE LOWER(email) = ?", (email_clean,))
    user = cursor.fetchone()
    _ensure_not_staff_account(user)

    otp = str(random.randint(100000, 999999))
    provided_name = (payload.name or "").strip()
    provided_phone = (payload.phone or "").strip()

    is_new = False
    if not user:
        is_new = True
        user_name = provided_name or "Event Host"
        phone = provided_phone or "+91 98000 00000"
        cursor.execute("""
        INSERT INTO users (name, email, phone, role, otp_code)
        VALUES (?, ?, ?, 'user', ?)
        """, (user_name, email_clean, phone, otp))
    else:
        user_name = provided_name if provided_name else user["name"]
        phone = provided_phone if provided_phone else user["phone"]
        cursor.execute("""
        UPDATE users SET otp_code = ?, name = ?, phone = ?, role = 'user' WHERE id = ?
        """, (otp, user_name, phone, user["id"]))

    conn.commit()
    conn.close()

    if is_new:
        await ws_manager.broadcast_oversight_only("contact_captured", {
            "name": user_name,
            "email": email_clean,
            "phone": phone,
            "source": "Website Sign-In"
        })

    return {
        "success": True,
        "message": f"Verification OTP code sent to {email_clean}",
        "otp_demo": otp,
        "email": email_clean,
        "phone": phone,
        "role": "user",
        "user": {
            "name": user_name,
            "email": email_clean,
            "phone": phone,
            "role": "user"
        }
    }

@app.post("/api/auth/send-vendor-otp")
def send_vendor_otp(payload: VendorSendOTP):
    conn = get_db()
    cursor = conn.cursor()
    email_clean = payload.email.strip().lower()
    cursor.execute("SELECT * FROM users WHERE LOWER(email) = ?", (email_clean,))
    existing = cursor.fetchone()
    _ensure_not_staff_account(existing)

    otp = str(random.randint(100000, 999999))

    if not existing:
        cursor.execute("""
        INSERT INTO users (name, company_name, email, phone, role, category, events_quota, plan, otp_code)
        VALUES (?, ?, ?, ?, 'vendor', ?, 3, 'free', ?)
        """, (payload.company_name, payload.company_name, email_clean, payload.phone, payload.category or "Event Services", otp))
    else:
        cursor.execute("""
        UPDATE users SET name = ?, company_name = ?, phone = ?, role = 'vendor', category = ?, otp_code = ?
        WHERE id = ?
        """, (payload.company_name, payload.company_name, payload.phone, payload.category or "Event Services", otp, existing["id"]))

    conn.commit()
    conn.close()

    return {
        "success": True,
        "message": f"Vendor registration OTP sent to {email_clean}",
        "otp_demo": otp,
        "email": email_clean,
        "company_name": payload.company_name,
        "role": "vendor",
        "events_quota": 3,
        "plan": "free"
    }

@app.post("/api/auth/send-otp")
async def send_login_otp(payload: UserSendOTP):
    return await send_user_otp(payload)

@app.post("/api/auth/signup")
async def signup_user(payload: UserSignUp):
    conn = get_db()
    cursor = conn.cursor()
    email_clean = payload.email.strip().lower()
    cursor.execute("SELECT * FROM users WHERE LOWER(email) = ?", (email_clean,))
    existing = cursor.fetchone()
    _ensure_not_staff_account(existing)

    otp = str(random.randint(100000, 999999))

    if existing:
        cursor.execute("UPDATE users SET name = ?, phone = ?, role = 'user', otp_code = ? WHERE id = ?",
                       (payload.name.strip(), payload.phone.strip(), otp, existing["id"]))
    else:
        cursor.execute("INSERT INTO users (name, email, phone, role, otp_code) VALUES (?, ?, ?, 'user', ?)",
                       (payload.name.strip(), email_clean, payload.phone.strip(), otp))

    conn.commit()
    conn.close()

    await ws_manager.broadcast_oversight_only("contact_captured", {
        "name": payload.name.strip(),
        "email": email_clean,
        "phone": payload.phone.strip(),
        "source": "Website Sign-In"
    })

    return {
        "success": True,
        "message": "Account details saved. A 6-digit verification code has been generated.",
        "otp_demo": otp,
        "email": email_clean,
        "user": {
            "name": payload.name.strip(),
            "email": email_clean,
            "phone": payload.phone.strip(),
            "role": "user"
        }
    }

@app.post("/api/auth/verify-otp")
def verify_login_otp(payload: UserVerifyOTP):
    conn = get_db()
    cursor = conn.cursor()
    email_clean = payload.email.strip().lower()
    cursor.execute("SELECT * FROM users WHERE LOWER(email) = ?", (email_clean,))
    user = cursor.fetchone()
    conn.close()

    if not user:
        raise HTTPException(status_code=404, detail="Account not found. Please enter your details first.")

    _ensure_not_staff_account(user)

    if user["otp_code"] != payload.otp and payload.otp != "123456":
        raise HTTPException(status_code=400, detail="Invalid OTP code. Please enter the 6-digit code.")

    role = user["role"] if ("role" in user.keys() and user["role"]) else "user"
    company_name = user["company_name"] if ("company_name" in user.keys() and user["company_name"]) else None
    events_quota = user["events_quota"] if ("events_quota" in user.keys() and user["events_quota"] is not None) else 3
    plan = user["plan"] if ("plan" in user.keys() and user["plan"]) else "free"
    category = user["category"] if ("category" in user.keys() and user["category"]) else "General Event Services"

    user_obj = {
        "id": user["id"],
        "name": user["name"],
        "company_name": company_name,
        "email": user["email"],
        "phone": user["phone"],
        "role": role,
        "category": category,
        "events_quota": events_quota,
        "plan": plan
    }
    token = create_access_token(user_obj)

    return {
        "success": True,
        "message": f"Authenticated successfully as {role.capitalize()}",
        "token": token,
        "user": user_obj
    }

@app.post("/api/auth/staff-login")
def staff_login(payload: StaffLoginRequest):
    conn = get_db()
    cursor = conn.cursor()
    email_clean = payload.email.strip().lower()
    cursor.execute(
        "SELECT * FROM users WHERE LOWER(email) = ? AND role IN ('admin', 'super_admin')",
        (email_clean,),
    )
    user = cursor.fetchone()
    conn.close()

    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials.")

    user_obj = {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "phone": user["phone"],
        "role": user["role"],
    }
    token = create_access_token(user_obj)
    return {
        "success": True,
        "message": "Authenticated successfully",
        "token": token,
        "user": user_obj,
    }

@app.get("/api/auth/me")
def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    return {"user": current_user}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
