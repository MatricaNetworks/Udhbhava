import random
import json
import uuid
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from database import init_db, get_db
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
    PhoneOTPRequest
)

app = FastAPI(
    title="Udhbhava API",
    description="Modern Event Planning & Event Service Booking Platform API",
    version="1.0.0"
)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
def create_planning_request(req: PlanningRequestCreate):
    conn = get_db()
    cursor = conn.cursor()
    
    # Generate unique readable booking reference
    ref_num = f"UDH-2026-{random.randint(1000, 9999)}"
    
    cursor.execute("""
    INSERT INTO planning_requests (
        reference_no, event_type, event_date, location, guest_count,
        budget_range, style_vibe, services_needed, venue_preference,
        special_notes, contact_name, contact_email, contact_phone,
        estimated_total, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        ref_num,
        req.event_type,
        req.event_date,
        req.location,
        req.guest_count,
        req.budget_range,
        req.style_vibe,
        json.dumps(req.services_needed),
        req.venue_preference,
        req.special_notes,
        req.contact_name,
        req.contact_email,
        req.contact_phone,
        req.estimated_total,
        "Request Submitted"
    ))
    conn.commit()
    inserted_id = cursor.lastrowid
    
    cursor.execute("SELECT * FROM planning_requests WHERE id = ?", (inserted_id,))
    row = cursor.fetchone()
    conn.close()

    return {
        "success": True,
        "message": "Your event planning request has been submitted successfully! An event concierge will contact you within 24 hours.",
        "data": {
            "id": row["id"],
            "reference_no": row["reference_no"],
            "event_type": row["event_type"],
            "event_date": row["event_date"],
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
            "created_at": str(row["created_at"])
        }
    }

@app.get("/api/planning-requests")
def list_planning_requests():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM planning_requests ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()

    result = []
    for r in rows:
        result.append({
            "id": r["id"],
            "reference_no": r["reference_no"],
            "event_type": r["event_type"],
            "event_date": r["event_date"],
            "location": r["location"],
            "guest_count": r["guest_count"],
            "budget_range": r["budget_range"],
            "style_vibe": r["style_vibe"],
            "services_needed": json.loads(r["services_needed"] or "[]"),
            "venue_preference": r["venue_preference"],
            "special_notes": r["special_notes"],
            "contact_name": r["contact_name"],
            "contact_email": r["contact_email"],
            "contact_phone": r["contact_phone"],
            "estimated_total": r["estimated_total"],
            "status": r["status"],
            "created_at": str(r["created_at"])
        })
    return result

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

# ==================== AUTHENTICATION (USER & VENDOR TABS WITH PHONE LOGIN -> OTP TO REGISTERED EMAIL) ====================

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

@app.post("/api/auth/send-user-otp-by-phone")
def send_user_otp_by_phone(payload: PhoneOTPRequest):
    conn = get_db()
    cursor = conn.cursor()

    cleaned = payload.phone.replace(" ", "").replace("-", "").replace("+91", "").strip()

    # Search existing user by phone
    cursor.execute("""
    SELECT * FROM users
    WHERE REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+91', '') = ?
       OR phone LIKE ?
    """, (cleaned, f"%{cleaned}%"))
    user = cursor.fetchone()

    otp = str(random.randint(100000, 999999))

    if user:
        email = user["email"]
        user_name = user["name"]
        cursor.execute("UPDATE users SET otp_code = ?, role = 'user' WHERE id = ?", (otp, user["id"]))
    else:
        # First-time phone user: link seamlessly to registered host email on file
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
        "message": f"Security OTP dispatched to your registered email",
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
        company = vendor["company_name"] or vendor["name"]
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
        "message": f"Security OTP dispatched to your registered business email",
        "masked_email": mask_email_display(email),
        "email": email,
        "phone": payload.phone,
        "role": "vendor",
        "events_quota": 3,
        "otp_demo": otp
    }

@app.post("/api/auth/send-user-otp")
def send_user_otp(payload: UserSendOTP):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (payload.email,))
    user = cursor.fetchone()

    otp = str(random.randint(100000, 999999))
    phone = payload.phone or "+91 98000 00000"

    if not user:
        cursor.execute("""
        INSERT INTO users (name, email, phone, role, otp_code)
        VALUES (?, ?, ?, 'user', ?)
        """, ("Event Host", payload.email, phone, otp))
        user_name = "Event Host"
    else:
        cursor.execute("""
        UPDATE users SET otp_code = ?, phone = COALESCE(?, phone), role = 'user' WHERE email = ?
        """, (otp, payload.phone, payload.email))
        user_name = user["name"]
        phone = payload.phone or user["phone"]

    conn.commit()
    conn.close()

    return {
        "success": True,
        "message": f"Verification OTP code sent to {payload.email}",
        "otp_demo": otp,
        "email": payload.email,
        "phone": phone,
        "role": "user",
        "user": {
            "name": user_name,
            "email": payload.email,
            "phone": phone,
            "role": "user"
        }
    }

@app.post("/api/auth/send-vendor-otp")
def send_vendor_otp(payload: VendorSendOTP):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (payload.email,))
    existing = cursor.fetchone()

    otp = str(random.randint(100000, 999999))

    if not existing:
        cursor.execute("""
        INSERT INTO users (name, company_name, email, phone, role, category, events_quota, plan, otp_code)
        VALUES (?, ?, ?, ?, 'vendor', ?, 3, 'free', ?)
        """, (payload.company_name, payload.company_name, payload.email, payload.phone, payload.category or "Event Services", otp))
    else:
        cursor.execute("""
        UPDATE users SET name = ?, company_name = ?, phone = ?, role = 'vendor', category = ?, otp_code = ?
        WHERE email = ?
        """, (payload.company_name, payload.company_name, payload.phone, payload.category or "Event Services", otp, payload.email))

    conn.commit()
    conn.close()

    return {
        "success": True,
        "message": f"Vendor registration OTP sent to {payload.email}",
        "otp_demo": otp,
        "email": payload.email,
        "company_name": payload.company_name,
        "role": "vendor",
        "events_quota": 3,
        "plan": "free"
    }

@app.post("/api/auth/send-otp")
def send_login_otp(payload: UserSendOTP):
    # Backwards compatible alias for user otp
    return send_user_otp(payload)

@app.post("/api/auth/signup")
def signup_user(payload: UserSignUp):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (payload.email,))
    existing = cursor.fetchone()

    otp = str(random.randint(100000, 999999))

    if existing:
        cursor.execute("UPDATE users SET name = ?, phone = ?, role = 'user', otp_code = ? WHERE email = ?",
                       (payload.name, payload.phone, otp, payload.email))
    else:
        cursor.execute("INSERT INTO users (name, email, phone, role, otp_code) VALUES (?, ?, ?, 'user', ?)",
                       (payload.name, payload.email, payload.phone, otp))

    conn.commit()
    conn.close()

    return {
        "success": True,
        "message": f"Account details saved. A 6-digit verification code has been generated.",
        "otp_demo": otp,
        "email": payload.email,
        "user": {
            "name": payload.name,
            "email": payload.email,
            "phone": payload.phone,
            "role": "user"
        }
    }

@app.post("/api/auth/verify-otp")
def verify_login_otp(payload: UserVerifyOTP):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (payload.email,))
    user = cursor.fetchone()
    conn.close()

    if not user:
        raise HTTPException(status_code=404, detail="Account not found. Please enter your details first.")

    # Match OTP (also allow 123456 as backup demo master code)
    if user["otp_code"] != payload.otp and payload.otp != "123456":
        raise HTTPException(status_code=400, detail="Invalid OTP code. Please enter the 6-digit code.")

    role = user["role"] if ("role" in user.keys() and user["role"]) else "user"
    company_name = user["company_name"] if ("company_name" in user.keys() and user["company_name"]) else None
    events_quota = user["events_quota"] if ("events_quota" in user.keys() and user["events_quota"] is not None) else 3
    plan = user["plan"] if ("plan" in user.keys() and user["plan"]) else "free"
    category = user["category"] if ("category" in user.keys() and user["category"]) else "General Event Services"

    return {
        "success": True,
        "message": f"Authenticated successfully as {role.capitalize()}",
        "user": {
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
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
