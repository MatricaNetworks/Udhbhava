import sqlite3
import json
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "udhbhava.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # Event Categories / Types
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS event_types (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        tagline TEXT,
        description TEXT,
        grid_size TEXT DEFAULT 'medium',
        image_url TEXT,
        typical_guest_range TEXT,
        starting_budget_range TEXT,
        recommended_services TEXT
    )
    """)

    # Service Categories
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS service_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        short_description TEXT,
        full_description TEXT,
        icon_name TEXT,
        image_url TEXT,
        starting_price_display TEXT,
        starting_price_num INTEGER
    )
    """)

    # Services / Vendors
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category_slug TEXT NOT NULL,
        provider_name TEXT NOT NULL,
        location TEXT NOT NULL,
        city TEXT NOT NULL,
        short_description TEXT,
        full_description TEXT,
        starting_price INTEGER,
        price_unit TEXT,
        rating REAL DEFAULT 4.9,
        reviews_count INTEGER DEFAULT 35,
        image_url TEXT,
        gallery TEXT,
        features TEXT,
        badge TEXT,
        FOREIGN KEY (category_slug) REFERENCES service_categories (slug)
    )
    """)

    # Venues
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS venues (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        venue_type TEXT NOT NULL,
        location TEXT NOT NULL,
        city TEXT NOT NULL,
        capacity_text TEXT NOT NULL,
        capacity_min INTEGER,
        capacity_max INTEGER,
        starting_price INTEGER,
        price_unit TEXT,
        rating REAL DEFAULT 4.9,
        reviews_count INTEGER DEFAULT 42,
        image_url TEXT,
        gallery TEXT,
        features TEXT,
        ideal_for TEXT,
        description TEXT
    )
    """)

    # Planning Requests / Inquiries
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS planning_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reference_no TEXT UNIQUE NOT NULL,
        event_type TEXT NOT NULL,
        event_date TEXT,
        location TEXT,
        guest_count INTEGER,
        budget_range TEXT,
        style_vibe TEXT,
        services_needed TEXT,
        venue_preference TEXT,
        special_notes TEXT,
        contact_name TEXT,
        contact_email TEXT,
        contact_phone TEXT,
        estimated_total INTEGER,
        status TEXT DEFAULT 'Request Submitted',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Partner / Vendor Applications ("List Your Services")
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS vendor_applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        business_name TEXT NOT NULL,
        category TEXT NOT NULL,
        city TEXT NOT NULL,
        contact_person TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        portfolio_url TEXT,
        experience_years INTEGER,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Users & Auth
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT NOT NULL,
        otp_code TEXT,
        otp_created_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Payments & Milestone Deposits
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        payment_ref TEXT UNIQUE NOT NULL,
        request_reference_no TEXT,
        user_email TEXT,
        amount INTEGER NOT NULL,
        payment_type TEXT DEFAULT 'Date Holding Deposit',
        payment_method TEXT,
        status TEXT DEFAULT 'Completed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Live Lead Messaging Channel (Text, Voice Recordings, Callback, Call, Google Meet, Quote/Milestone Cards)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS lead_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lead_id INTEGER NOT NULL,
        sender_role TEXT NOT NULL,
        sender_name TEXT NOT NULL,
        sender_email TEXT,
        message_type TEXT DEFAULT 'text',
        content TEXT,
        metadata_json TEXT,
        audio_url TEXT,
        audio_duration REAL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (lead_id) REFERENCES planning_requests (id)
    )
    """)

    # Multi-round Quote Revisions (Discounts, Price Increases/Decreases, Finalization)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS quote_revisions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lead_id INTEGER NOT NULL,
        revision_no INTEGER NOT NULL,
        created_by_role TEXT NOT NULL,
        created_by_name TEXT NOT NULL,
        items_json TEXT NOT NULL,
        subtotal INTEGER DEFAULT 0,
        discount_type TEXT DEFAULT 'flat',
        discount_value REAL DEFAULT 0,
        discount_amount INTEGER DEFAULT 0,
        price_adjustment INTEGER DEFAULT 0,
        adjustment_reason TEXT,
        tax_percent REAL DEFAULT 18,
        tax_amount INTEGER DEFAULT 0,
        grand_total INTEGER DEFAULT 0,
        notes TEXT,
        is_final INTEGER DEFAULT 0,
        status TEXT DEFAULT 'sent',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (lead_id) REFERENCES planning_requests (id)
    )
    """)

    # Add-ons proposed by either Client or Admin
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS lead_addons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lead_id INTEGER NOT NULL,
        proposed_by_role TEXT NOT NULL,
        proposed_by_name TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        proposed_price INTEGER DEFAULT 0,
        status TEXT DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (lead_id) REFERENCES planning_requests (id)
    )
    """)

    # Final OTP-verified Invoices
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_number TEXT UNIQUE NOT NULL,
        lead_id INTEGER UNIQUE NOT NULL,
        quote_revision_id INTEGER NOT NULL,
        client_name TEXT NOT NULL,
        client_email TEXT NOT NULL,
        client_phone TEXT NOT NULL,
        event_type TEXT NOT NULL,
        event_date TEXT,
        event_time TEXT,
        place_name TEXT,
        map_address TEXT,
        latitude REAL,
        longitude REAL,
        guest_count INTEGER,
        items_json TEXT NOT NULL,
        subtotal INTEGER DEFAULT 0,
        discount_amount INTEGER DEFAULT 0,
        price_adjustment INTEGER DEFAULT 0,
        tax_percent REAL DEFAULT 18,
        tax_amount INTEGER DEFAULT 0,
        grand_total INTEGER DEFAULT 0,
        negotiation_rounds INTEGER DEFAULT 1,
        terms_version TEXT DEFAULT 'UDHBHAVA-TC-2026-v1',
        terms_accepted_at TEXT,
        otp_verified_at TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (lead_id) REFERENCES planning_requests (id)
    )
    """)

    # Platform Settings (e.g. Calling number configurable later; never discloses WhatsApp)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS platform_settings (
        key TEXT PRIMARY KEY,
        value TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    _ensure_column(cursor, "users", "role", "TEXT DEFAULT 'user'")
    _ensure_column(cursor, "users", "password_hash", "TEXT")
    _ensure_column(cursor, "users", "session_token", "TEXT")
    _ensure_column(cursor, "users", "company_name", "TEXT")
    _ensure_column(cursor, "users", "category", "TEXT")
    _ensure_column(cursor, "users", "events_quota", "INTEGER DEFAULT 3")
    _ensure_column(cursor, "users", "plan", "TEXT DEFAULT 'free'")

    _ensure_column(cursor, "planning_requests", "user_id", "INTEGER")
    _ensure_column(cursor, "planning_requests", "event_time", "TEXT")
    _ensure_column(cursor, "planning_requests", "place_name", "TEXT")
    _ensure_column(cursor, "planning_requests", "map_address", "TEXT")
    _ensure_column(cursor, "planning_requests", "latitude", "REAL")
    _ensure_column(cursor, "planning_requests", "longitude", "REAL")
    _ensure_column(cursor, "planning_requests", "lifecycle_stage", "TEXT DEFAULT 'NEW_LEAD'")
    _ensure_column(cursor, "planning_requests", "negotiation_rounds", "INTEGER DEFAULT 0")
    _ensure_column(cursor, "planning_requests", "current_quote_id", "INTEGER")
    _ensure_column(cursor, "planning_requests", "final_quote_id", "INTEGER")
    _ensure_column(cursor, "planning_requests", "admin_agreed", "INTEGER DEFAULT 0")
    _ensure_column(cursor, "planning_requests", "user_agreed", "INTEGER DEFAULT 0")
    _ensure_column(cursor, "planning_requests", "terms_accepted", "INTEGER DEFAULT 0")
    _ensure_column(cursor, "planning_requests", "terms_accepted_at", "TEXT")
    _ensure_column(cursor, "planning_requests", "invoice_otp", "TEXT")
    _ensure_column(cursor, "planning_requests", "invoice_otp_created_at", "TEXT")
    _ensure_column(cursor, "planning_requests", "invoice_verified_at", "TEXT")
    _ensure_column(cursor, "planning_requests", "invoice_number", "TEXT")

    _ensure_column(cursor, "quote_revisions", "adjustment_reason", "TEXT")

    os.makedirs(os.path.join(os.path.dirname(__file__), "uploads", "recordings"), exist_ok=True)

    conn.commit()
    seed_data(conn)
    ensure_system_accounts(conn)
    conn.close()


def _ensure_column(cursor, table: str, column: str, definition: str):
    cursor.execute(f"PRAGMA table_info({table})")
    existing = {row[1] for row in cursor.fetchall()}
    if column not in existing:
        cursor.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")


def ensure_system_accounts(conn):
    from auth_utils import hash_password

    cursor = conn.cursor()
    admin_email = os.environ.get("UDHBHAVA_ADMIN_EMAIL", "admin@udhbhava.com")
    admin_password = os.environ.get("UDHBHAVA_ADMIN_PASSWORD", "Admin@Udhbhava2026")
    super_email = os.environ.get("UDHBHAVA_SUPERADMIN_EMAIL", "superadmin@udhbhava.com")
    super_password = os.environ.get("UDHBHAVA_SUPERADMIN_PASSWORD", "Oversight@Udhbhava2026")

    cursor.execute("SELECT id FROM users WHERE email = ?", (admin_email,))
    admin_row = cursor.fetchone()
    admin_hash = hash_password(admin_password)
    if admin_row:
        cursor.execute(
            "UPDATE users SET role = 'admin', password_hash = ?, phone = 'Internal Desk' WHERE id = ?",
            (admin_hash, admin_row["id"]),
        )
    else:
        cursor.execute(
            "INSERT INTO users (name, email, phone, role, password_hash) VALUES (?, ?, ?, 'admin', ?)",
            ("Udhbhava Operations Admin", admin_email, "Internal Desk", admin_hash),
        )

    cursor.execute("SELECT id FROM users WHERE email = ?", (super_email,))
    super_row = cursor.fetchone()
    super_hash = hash_password(super_password)
    if super_row:
        cursor.execute(
            "UPDATE users SET role = 'super_admin', password_hash = ?, phone = 'Oversight Desk' WHERE id = ?",
            (super_hash, super_row["id"]),
        )
    else:
        cursor.execute(
            "INSERT INTO users (name, email, phone, role, password_hash) VALUES (?, ?, ?, 'super_admin', ?)",
            ("Executive Oversight", super_email, "Oversight Desk", super_hash),
        )

    cursor.execute(
        "INSERT OR IGNORE INTO platform_settings (key, value) VALUES ('calling_number', '')"
    )
    conn.commit()

def seed_data(conn):
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM event_types")
    if cursor.fetchone()[0] > 0:
        return

    # Seed Event Types with sophisticated editorial descriptions and real high-res photography
    event_types = [
        (
            "wedding",
            "Wedding",
            "From your mandap or altar to the grand celebration",
            "Comprehensive curation for your celebrations: venue, immersive floral decor, multi-course culinary experiences, candid cinematography, and personal concierge.",
            "large",
            "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80",
            "200 – 1,200+ guests",
            "₹5,00,000 – ₹50,00,000+",
            json.dumps(["venue", "decoration", "catering", "photography", "videography", "music-dj", "makeup-styling", "mehendi"])
        ),
        (
            "birthday",
            "Birthday Celebration",
            "Milestone birthdays and bespoke private parties",
            "Curate vibrant themes, signature pastry & catering, interactive live entertainment, ambient lighting, and bespoke sound.",
            "medium",
            "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=80",
            "30 – 250 guests",
            "₹50,000 – ₹5,00,000",
            json.dumps(["venue", "decoration", "catering", "music-dj", "entertainment", "photography"])
        ),
        (
            "corporate",
            "Corporate Event",
            "Conferences, product launches & annual galas",
            "Flawless corporate staging, executive keynote AV, attendee check-in logistics, fine banqueting, and brand-first spatial design.",
            "medium",
            "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80",
            "50 – 1,000+ guests",
            "₹1,50,000 – ₹25,00,000+",
            json.dumps(["venue", "event-planning", "catering", "videography", "photography", "decoration"])
        ),
        (
            "engagement",
            "Engagement Ceremony",
            "Intimate rituals and modern ring celebrations",
            "Intimate aesthetic settings, floral ring backdrops, acoustic string ensembles, and fine dining for your closest circle.",
            "small",
            "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
            "50 – 300 guests",
            "₹1,00,000 – ₹10,00,000",
            json.dumps(["venue", "decoration", "photography", "catering", "makeup-styling"])
        ),
        (
            "reception",
            "Reception",
            "Grand banqueting, live music and formal toasts",
            "Architectural stage lighting, curated signature cocktails, bespoke gourmet banqueting, and seamless guest movement.",
            "small",
            "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=800&q=80",
            "150 – 800 guests",
            "₹3,00,000 – ₹30,00,000",
            json.dumps(["venue", "catering", "decoration", "music-dj", "photography"])
        ),
        (
            "conference",
            "Conference & Summit",
            "Multi-track auditoriums, hybrid AV and VIP lounges",
            "High-capacity amphitheaters, synchronous live streaming, speaker green rooms, and seamless delegate hospitality.",
            "small",
            "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
            "100 – 2,500 guests",
            "₹2,00,000 – ₹40,00,000",
            json.dumps(["venue", "event-planning", "videography", "catering", "transportation"])
        ),
        (
            "party",
            "Private Soirée & Party",
            "Rooftops, poolside lounges and cocktail nights",
            "DJ consoles, state-of-the-art acoustic setups, mixologist craft bars, and electric party ambience.",
            "small",
            "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80",
            "25 – 200 guests",
            "₹40,000 – ₹4,00,000",
            json.dumps(["venue", "music-dj", "catering", "entertainment", "photography"])
        ),
        (
            "baby-shower",
            "Baby Shower",
            "Gentle pastels, warm florals and joyful gatherings",
            "Whimsical photo backdrops, dessert grazing tables, custom invitations, and delicate floral aesthetics.",
            "small",
            "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80",
            "30 – 120 guests",
            "₹35,000 – ₹2,50,000",
            json.dumps(["decoration", "catering", "photography", "venue", "invitations"])
        ),
        (
            "anniversary",
            "Anniversary Celebration",
            "Romantic candlelit courtyards and milestone galas",
            "Intimate dining experiences, heritage venue reservations, acoustic violinists, and keepsake portraiture.",
            "small",
            "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=800&q=80",
            "20 – 150 guests",
            "₹50,000 – ₹6,00,000",
            json.dumps(["venue", "catering", "photography", "music-dj", "decoration"])
        ),
        (
            "other",
            "Bespoke / Custom Event",
            "Cultural festivals, gallery openings, family reunions",
            "Have a unique vision? Our master event concierges assemble custom-matched vendors for any scale.",
            "large",
            "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80",
            "Any guest size",
            "Tailored to vision",
            json.dumps(["event-planning", "venue", "decoration", "catering", "entertainment"])
        )
    ]

    cursor.executemany("""
    INSERT INTO event_types (slug, name, tagline, description, grid_size, image_url, typical_guest_range, starting_budget_range, recommended_services)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, event_types)

    # Seed Service Categories
    categories = [
        (
            "venues",
            "Venues",
            "Find the right setting for your event.",
            "Palaces, glasshouses, grand banquet halls, open lawns, and modern corporate convention centers.",
            "Building2",
            "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
            "From ₹75,000 / day",
            75000
        ),
        (
            "decoration",
            "Decoration",
            "Create the atmosphere you imagined.",
            "Contemporary floral styling, thematic stage sets, ambient architectural lighting, and personalized accents.",
            "Sparkles",
            "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=800&q=80",
            "From ₹30,000",
            30000
        ),
        (
            "catering",
            "Catering",
            "Food and beverage services for your guests.",
            "Gourmet regional feasts, live artisanal counters, international platters, and craft mixology.",
            "Utensils",
            "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80",
            "From ₹650 / plate",
            650
        ),
        (
            "photography",
            "Photography",
            "Capture the moments that matter.",
            "Editorial wedding portraiture, candid celebration snaps, aerial drone captures, and instant prints.",
            "Camera",
            "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=80",
            "From ₹40,000 / day",
            40000
        ),
        (
            "videography",
            "Videography",
            "Turn your event into cinematic memories.",
            "4K documentary films, cinematic teaser reels, drone coverage, and high-fidelity live broadcast.",
            "Video",
            "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80",
            "From ₹50,000 / day",
            50000
        ),
        (
            "music-dj",
            "Music & DJ",
            "Set the mood for your celebration.",
            "Club DJs, acoustic instrumentalists, classical fusion bands, and concert-grade PA systems.",
            "Music",
            "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80",
            "From ₹25,000 / gig",
            25000
        ),
        (
            "entertainment",
            "Entertainment",
            "Performers, artists and memorable experiences.",
            "Live vocalists, choreographers, illusionists, celebrity emcees, and interactive guest booths.",
            "PartyPopper",
            "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80",
            "From ₹20,000",
            20000
        ),
        (
            "event-planning",
            "Event Planning",
            "Professional support from planning to execution.",
            "Dedicated event directors, RSVP and hospitality desks, vendor coordination, and minute-by-minute execution.",
            "CalendarCheck",
            "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80",
            "From ₹60,000 / event",
            60000
        ),
        (
            "makeup-styling",
            "Makeup & Styling",
            "Bespoke looks for hosts and bridal parties.",
            "High-definition bridal makeup, hairstyling, saree draping, and groomsmen grooming.",
            "Palette",
            "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80",
            "From ₹18,000",
            18000
        )
    ]

    cursor.executemany("""
    INSERT INTO service_categories (slug, name, short_description, full_description, icon_name, image_url, starting_price_display, starting_price_num)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, categories)

    # Seed Venues
    venues = [
        (
            "The Grand Pavilion & Meadows",
            "Luxury Banquet & Glasshouse",
            "Sadashivnagar, Bengaluru",
            "Bengaluru",
            "Up to 800 guests",
            100, 800,
            180000, "per day",
            4.95, 68,
            "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
            json.dumps([
                "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
                "https://images.unsplash.com/photo-1544928141-8c44b9b71f9a?auto=format&fit=crop&w=900&q=80",
                "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80"
            ]),
            json.dumps(["Climate-Controlled Glasshouse", "Lush Manicured Lawn", "Bridal Suites", "Valet Parking (250+ cars)", "In-House AV & Acoustic Wall Panels"]),
            json.dumps(["wedding", "reception", "corporate", "anniversary"]),
            "A seamless blend of modern architectural glass framing and whispering eucalyptus groves. Ideal for grand wedding banquets and high-profile corporate galas."
        ),
        (
            "Heritage Royal Courtyard",
            "Palatial Heritage Villa",
            "Palace Grounds, Bengaluru",
            "Bengaluru",
            "Up to 1,200 guests",
            200, 1200,
            275000, "per day",
            4.98, 94,
            "/destinations/bengaluru-palace.jpg",
            json.dumps([
                "/destinations/bengaluru-palace.jpg",
                "/destinations/bengaluru.jpg"
            ]),
            json.dumps(["Carved Stone Pillars", "Open Sky Star Courtyard", "Grand Stage Setup", "Royal Carriage Entryway", "Dedicated Catering Prep Kitchen"]),
            json.dumps(["wedding", "reception", "engagement", "cultural"]),
            "Traditional royal architecture combined with modern luxury amenities. The quintessential heritage backdrop for timeless Indian weddings and grand receptions."
        ),
        (
            "The Horizon Deck & Skyline Loft",
            "Modern Rooftop & Event Lounge",
            "Indiranagar / MG Road, Bengaluru",
            "Bengaluru",
            "Up to 250 guests",
            40, 250,
            95000, "per day",
            4.92, 45,
            "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=900&q=80",
            json.dumps([
                "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=900&q=80",
                "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80"
            ]),
            json.dumps(["Panoramic City View", "Integrated Martin Audio Sound", "Custom Mixology Island", "Mood Lighting Automation", "Indoor + Terrace Deck"]),
            json.dumps(["birthday", "party", "anniversary", "corporate"]),
            "A chic industrial-luxe rooftop offering sweeping skyline views, ambient sunset lounges, and top-tier sound engineering for cocktail parties and milestones."
        ),
        (
            "Verona Botanical Orangerie",
            "Conservatory & Garden Lawn",
            "Whitefield, Bengaluru",
            "Bengaluru",
            "Up to 500 guests",
            80, 500,
            140000, "per day",
            4.89, 52,
            "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=80",
            json.dumps([
                "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=80",
                "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80"
            ]),
            json.dumps(["Greenhouse Glass Architecture", "Exotic Flora Sanctuary", "Ambient Festoon Lighting", "Rainproof Pergolas", "Private Dressing Rooms"]),
            json.dumps(["wedding", "engagement", "baby-shower", "party"]),
            "European-inspired conservatory surrounded by manicured topiary and botanical groves. Bathed in natural sunlight by day and starry candlelit glow by night."
        ),
        (
            "Apex Convention Center & Plenary",
            "Corporate Auditorium & Expo Hall",
            "Electronic City, Bengaluru",
            "Bengaluru",
            "Up to 1,500 guests",
            150, 1500,
            220000, "per day",
            4.94, 76,
            "/portfolio/work-03.jpg",
            json.dumps([
                "/portfolio/work-03.jpg",
                "/portfolio/work-05.jpg"
            ]),
            json.dumps(["Dual 4K LED Walls", "Tiered Keynote Seating", "Simultaneous Translation Booths", "High-Density Fiber Wi-Fi", "Green Room Suites"]),
            json.dumps(["corporate", "conference", "other"]),
            "Engineered specifically for national summits, tech product reveals, and annual general meetings. Complete turnkey AV and delegate registration infrastructure."
        ),
        (
            "Seraphina Lakeside Estate",
            "Private Waterfront Retreat",
            "Yelahanka Lake, Bengaluru",
            "Bengaluru",
            "Up to 400 guests",
            50, 400,
            165000, "per day",
            4.96, 61,
            "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
            json.dumps([
                "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80"
            ]),
            json.dumps(["Waterfront Deck", "Infinity Lawn", "Private Villa Rooms for Hosts", "Evening Sunset Orientation", "Artisanal Bar Station"]),
            json.dumps(["wedding", "anniversary", "engagement", "party"]),
            "Secluded sanctuary overlooking peaceful waters. A breath of fresh air and total privacy for memorable vows and sunset celebrations."
        ),
        (
            "Mysuru Royal Heritage Durbar & Courtyards",
            "Royal Heritage Palace & Courtyards",
            "Lalitha Mahal Road, Mysuru",
            "Mysuru",
            "Up to 1,000 guests",
            100, 1000,
            350000, "per day",
            4.99, 120,
            "/destinations/mysuru.jpg",
            json.dumps(["/destinations/mysuru.jpg"]),
            json.dumps(["Royal Archways & Balconies", "Grand Ceremonial Courtyard", "Heritage Banquet Hall", "Procession Forecourt", "Luxury Guest Suites"]),
            json.dumps(["wedding", "reception", "anniversary", "cultural"]),
            "An iconic heritage palace setting in Mysuru combining classical Wadiyar grandeur with manicured royal lawns and torchlit evening courtyards."
        ),
        (
            "The Coastal Grand Ballroom & Promenade",
            "Luxury Waterfront Ballroom",
            "Panambur Coast, Mangaluru",
            "Mangaluru",
            "Up to 650 guests",
            50, 650,
            240000, "per day",
            4.95, 85,
            "/destinations/mangaluru.jpg",
            json.dumps(["/destinations/mangaluru.jpg"]),
            json.dumps(["Arabian Sea Sunset Views", "Pillarless High-Ceiling Ballroom", "Dedicated Red Carpet Arrival", "Valet Concierge for 300 Cars", "Coastal & Continental Kitchen"]),
            json.dumps(["wedding", "corporate", "reception", "party"]),
            "Coastal Karnataka's definitive waterfront luxury venue overlooking the Arabian Sea in Mangaluru, with acoustic ballrooms and an open-air sea-view terrace."
        ),
        (
            "Coorg Misty Coffee Estate & Pavilion",
            "Hilltop Plantation Resort & Open Lawns",
            "Madikeri, Coorg (Kodagu)",
            "Coorg",
            "Up to 500 guests",
            40, 500,
            195000, "per day",
            4.97, 72,
            "/destinations/coorg.jpg",
            json.dumps(["/destinations/coorg.jpg"]),
            json.dumps(["Panoramic Coffee Estate Views", "Festoon-Lit Timber Pavilion", "Live Kodava & Regional Culinary Deck", "Open-Air Stage", "Boutique Estate Villas"]),
            json.dumps(["wedding", "party", "anniversary", "engagement"]),
            "Serene highland luxury nestled among misty Kodagu coffee plantations with cool mountain breezes, golden hour ceremonies, and intimate starry receptions."
        ),
        (
            "Hubballi Grand Convention Grounds & Manor",
            "Palatial Estate & Convention Arena",
            "Gokul Road, Hubballi–Dharwad",
            "Hubballi",
            "Up to 1,800 guests",
            200, 1800,
            320000, "per day",
            4.93, 105,
            "/destinations/hubballi.jpg",
            json.dumps(["/destinations/hubballi.jpg"]),
            json.dumps(["4-Acre Manicured Lawns", "Air-Conditioned German Hangar", "Full Concert Truss Rigging", "Illuminated Water Fountains", "VVIP Green Suites"]),
            json.dumps(["wedding", "reception", "corporate", "conference"]),
            "North Karnataka’s premier high-capacity convention estate designed for grand weddings, university convocations, and large-scale corporate summits."
        ),
        (
            "Hampi Heritage Stone Courtyard & Lawns",
            "Heritage Retreat & Royal Garden",
            "Kamalapura, Hampi",
            "Hampi",
            "Up to 700 guests",
            80, 700,
            210000, "per day",
            4.96, 64,
            "/destinations/hampi.jpg",
            json.dumps(["/destinations/hampi.jpg"]),
            json.dumps(["Vijayanagara Stone Archways", "Torchlit Courtyard Lawn", "Grand Banqueting Pavilion", "Private Heritage Suites", "State-of-the-Art Acoustics"]),
            json.dumps(["wedding", "reception", "engagement", "cultural"]),
            "Timeless Vijayanagara-inspired stone architecture and manicured courtyards set beside the monumental heritage landscape of Hampi."
        ),
        (
            "Kabini Waterside Sanctuary",
            "Backwater Estate & Forest Grove",
            "Karapura, Kabini",
            "Kabini",
            "Up to 350 guests",
            30, 350,
            175000, "per day",
            4.98, 59,
            "/destinations/kabini.jpg",
            json.dumps(["/destinations/kabini.jpg"]),
            json.dumps(["Private Riverside Jetty", "Backwater Sunset Lawn", "Traditional Carnatic & Folk Stage", "Luxury Spa & Riverfront Cottages", "Poolside Sundowner Deck"]),
            json.dumps(["wedding", "anniversary", "engagement", "party"]),
            "Tranquil riverfront sanctuary overlooking the Kabini backwaters — the quintessential Karnataka retreat for intimate, soul-stirring destination celebrations."
        )
    ]

    cursor.executemany("""
    INSERT INTO venues (name, venue_type, location, city, capacity_text, capacity_min, capacity_max, starting_price, price_unit, rating, reviews_count, image_url, gallery, features, ideal_for, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, venues)

    # Seed Sample Services / Providers
    services_list = [
        (
            "Lumière Editorial Wedding Photography",
            "photography",
            "Lumière Visuals",
            "Bengaluru & Destination",
            "Bengaluru",
            "Capture your day with award-winning documentary photographers and cinematographers.",
            "We believe in natural elegance, genuine laughter, and timeless portraits without forced smiles. Includes full 2-day dual photographer coverage, color-graded raw highlights, and hand-bound Italian leather heirloom album.",
            55000, "per day",
            4.97, 84,
            "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=80",
            json.dumps(["https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=80"]),
            json.dumps(["Dual Senior Shooters", "Drone Aerial Photography", "Next-Day Teaser Photos", "Private Cloud Gallery", "Heirloom Flush-Mount Album"]),
            "Top Rated"
        ),
        (
            "Botanica & Brass Floral Design",
            "decoration",
            "Botanica Studios",
            "Bengaluru",
            "Bengaluru",
            "Immersive floral installations, bespoke mandaps, and atmospheric event styling.",
            "From lush garden-inspired entry arches to suspended floral ceilings and subtle brass candlelight settings. We source fresh blooms ethically from local estates and design every vignette tailored to your aesthetic.",
            45000, "package",
            4.95, 72,
            "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=800&q=80",
            json.dumps(["https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=800&q=80"]),
            json.dumps(["Custom 3D Moodboard Preview", "Imported & Native Florals", "Ambient Fairy & Edison Lighting", "Stage & Photo Opportunity Sets", "Complete Setup & Tear Down"]),
            "Staff Pick"
        ),
        (
            "Saffron & Sage Fine Catering",
            "catering",
            "Saffron & Sage Hospitality",
            "Bengaluru & Across Karnataka",
            "Bengaluru",
            "Culinary masterworks ranging from royal heritage thalis to modern pan-Asian live counters.",
            "Led by master chefs with 5-star hotel heritage. We curate bespoke tasting menus with interactive counters (wood-fired pizza, live chaat carts, artisanal tawa roasts, and liquid nitrogen desserts).",
            850, "per guest",
            4.93, 110,
            "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80",
            json.dumps(["https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80"]),
            json.dumps(["Custom Tasting Session Included", "Full Linen & Porcelain Setup", "Uniformed White-Glove Servers", "Organic & Local Sourcing", "Zero Food-Waste Packaging"]),
            "Culinary Excellence"
        ),
        (
            "Kinetic Pulse Sound & DJ Collective",
            "music-dj",
            "Kinetic Audio Karnataka",
            "Bengaluru & Across Karnataka",
            "Bengaluru",
            "Concert-grade acoustics, versatile open-format DJs, and bespoke lighting programming.",
            "Specialized in wedding sangeets, afterparties, corporate gala nights, and birthday bashes. Curated tracklists spanning Bollywood retro-modern, deep house, hip-hop, and commercial anthems.",
            35000, "per evening",
            4.91, 58,
            "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80",
            json.dumps(["https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80"]),
            json.dumps(["RCF / JBL Line Array Sound", "DMX Intelligent Moving Heads", "Haze & Cold Spark Fountains", "Live Percussionist Collaboration", "Wireless Microphones Included"]),
            "Audience Favorite"
        ),
        (
            "Veritas Corporate Event Management",
            "event-planning",
            "Veritas Event Directors",
            "Bengaluru & Across Karnataka",
            "Bengaluru",
            "End-to-end production for summits, product unveilings, and executive retreats.",
            "Our team takes care of stage architecture, credential badging, live telecast sync, keynote speaker logistics, and sponsor booth fabrication.",
            75000, "project",
            4.96, 49,
            "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80",
            json.dumps(["https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80"]),
            json.dumps(["Dedicated Lead Producer", "Digital Guest Registration Desk", "Emergency & Risk Management Plan", "Branded Swag & Collateral Sourcing", "Vendor SLA Guarantee"]),
            "Corporate Specialist"
        ),
        (
            "CinemaCraft 4K Film & Drone Studio",
            "videography",
            "CinemaCraft Studios",
            "Bengaluru",
            "Bengaluru",
            "Narrative-driven cinematic films and Instagram reels crafted within 48 hours.",
            "We shoot on Netflix-approved 4K cameras with prime lenses to give your event a high-end film look. Audio recorded with multi-point lavaliers so every speech and vow is crystal clear.",
            60000, "per day",
            4.94, 63,
            "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80",
            json.dumps(["https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80"]),
            json.dumps(["3-to-5 Min Highlight Teaser", "Full Feature 45-Min Film", "Drone 4K 60fps Flight", "Vertical Reels for Social Media", "Licensed Soundtrack Score"]),
            "Cinematic Gold"
        ),
        (
            "Aura Bridal & Glamour Artistry",
            "makeup-styling",
            "Aura by Priya",
            "Bengaluru",
            "Bengaluru",
            "Flawless bridal HD looks, airbrush perfection, and coordinated bridesmaid glam.",
            "Using luxury cosmetics (Dior, Charlotte Tilbury, NARS, MAC). Includes personalized skin prep consultation, jewelry setting, and delicate flower hair weaving.",
            22000, "per session",
            4.98, 91,
            "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80",
            json.dumps(["https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80"]),
            json.dumps(["Airbrush & HD Finish", "Premium Lashes & Hair Extensions", "Draping & Styling Assistance", "On-Location Vanity Setup", "Touch-Up Kit Provided"]),
            "Bridal Choice"
        ),
        (
            "Harmonics Live Ensemble & Symphony",
            "entertainment",
            "Harmonics Ensemble",
            "Bengaluru & Across Karnataka",
            "Bengaluru",
            "Mesmerizing violin-cello duets, saxophone serenades, and fusion classical quartets.",
            "Elevate your guest arrival and dinner banquet with acoustic excellence. From Bollywood acoustic ballads to Western cinematic themes, they bring a regal atmosphere to any room.",
            30000, "performance",
            4.92, 40,
            "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80",
            json.dumps(["https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80"]),
            json.dumps(["Acoustic & Electric Sets", "Dedicated Sound Engineer", "Custom Song Arrangement on Request", "2 x 60 Min Performance Blocks", "Sophisticated Formal Attire"]),
            "Signature Sound"
        )
    ]

    cursor.executemany("""
    INSERT INTO services (title, category_slug, provider_name, location, city, short_description, full_description, starting_price, price_unit, rating, reviews_count, image_url, gallery, features, badge)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, services_list)

    # Seed an initial sample planning request for the "Manage Event" view demonstration
    cursor.execute("""
    INSERT INTO planning_requests (reference_no, event_type, event_date, location, guest_count, budget_range, style_vibe, services_needed, venue_preference, special_notes, contact_name, contact_email, contact_phone, estimated_total, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        "UDH-2026-8842",
        "wedding",
        "2026-12-18",
        "Sadashivnagar, Bengaluru",
        450,
        "₹15,00,000 - ₹25,00,000",
        "Regal & Botanical Elegance with Warm Candlelight",
        json.dumps(["venue", "decoration", "catering", "photography", "music-dj"]),
        "The Grand Pavilion & Meadows",
        "Need a separate welcome counter for arriving guests and authentic South Indian breakfast followed by continental dinner reception.",
        "Ananya Sharma",
        "ananya.s@example.com",
        "+91 98765 43210",
        1850000,
        "Proposals Ready"
    ))

    conn.commit()
