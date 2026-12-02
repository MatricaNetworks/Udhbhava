# Udhbhava — Event Management & Event Service Booking Platform

> **Plan the event. We'll help with the rest.**  
> *Everything your event needs, in one place.*

---

## 🌟 Overview & Product Positioning

**Udhbhava** is a modern, premium event management and event service booking platform built to help customers plan and book multi-faceted celebrations—such as **Weddings, Birthdays, Engagements, Receptions, Corporate Events, Conferences, Parties, and Custom Celebrations**.

This is **NOT a ticket-booking website**. Instead, it functions as a luxury digital concierge and marketplace connecting event hosts with verified:
- Event Venues
- Event Planners & Directors
- Decorators & Floral Stylists
- Caterers & Mixologists
- Photographers & Cinematographers
- DJs & Live Instrumental Ensembles
- Makeup & Hair Stylists
- Lighting, AV & Turnkey Production

---

## 🎨 Brand Identity & Design System

### 1. Color Palette
- **Primary Technology Identity**:
  - Deep Plum: `#6D28D9`
  - Primary Violet: `#7C3AED`
  - Primary Light: `#8B5CF6`
- **Secondary & Accents**:
  - Warm Coral: `#F05A5B` (Special CTAs, event moments)
  - Champagne Gold: `#D9A441` (Luxury touches, wedding accents)
  - Warm Rose: `#E8A0A8`
- **Neutrals (Light Mode)**:
  - White: `#FFFFFF`
  - Off White: `#FAFAF8`
  - Warm Surface: `#F7F5F2`
  - Light Gray: `#F1F1EF`
  - Border: `#E4E2DE`
  - Dark Text: `#17151A`
  - Secondary Text: `#57545C`
  - Muted Text: `#85818A`
- **Dark Mode (Cinematic & Deep)**:
  - Background: `#0D0B10`
  - Secondary: `#141118`
  - Surface: `#1A1620`
  - Border: `#302936`
  - Primary Text: `#FAF8FC`
  - Secondary Text: `#C8C2CE`
  - Violet Accent: `#8B5CF6`

### 2. Typography
- **Primary Font**: [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans)
- **Display Font**: [DM Sans](https://fonts.google.com/specimen/DM+Sans)

---

## 🚀 Architecture & Tech Stack

- **Frontend**: React (Vite, Tailwind CSS v4, Lucide React icons)
- **Backend**: Python 3 (FastAPI, Uvicorn, SQLite3, Pydantic)
- **Database**: SQLite3 (`backend/udhbhava.db` with automated seed generator)

```
Udhbhava/
├── backend/
│   ├── database.py       # SQLite3 schema, seed data, and connection helpers
│   ├── models.py         # Pydantic validation schemas
│   ├── main.py           # FastAPI REST API endpoints
│   └── requirements.txt  # Python requirements
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx               # Header, theme toggle, search, shortcuts
│   │   │   ├── Hero.jsx                 # "What are you planning?" primary prompt
│   │   │   ├── EventTypeSelector.jsx    # Mixed asymmetric card grid
│   │   │   ├── ServiceGrid.jsx          # Services category tabs and cards
│   │   │   ├── ServiceCard.jsx          # Clean editorial service card
│   │   │   ├── VenueGrid.jsx            # Curated venue showcase
│   │   │   ├── VenueCard.jsx            # Venue capacity, price & details
│   │   │   ├── WeddingFeature.jsx       # Signature Wedding Suite section
│   │   │   ├── CorporateFeature.jsx     # Enterprise & Summit section
│   │   │   ├── CostEstimator.jsx        # Interactive real-time budget calculator
│   │   │   ├── HowItWorks.jsx           # 4-step clean visual timeline
│   │   │   ├── WhyChooseUs.jsx          # 6 core platform advantages
│   │   │   ├── FinalCTA.jsx             # "Let's plan something unforgettable"
│   │   │   ├── Footer.jsx               # Categories, services, legal, social
│   │   │   ├── PlanningWizardModal.jsx  # Multi-step event planning & inquiry flow
│   │   │   ├── ManageEventsDrawer.jsx   # "My Events" request management view
│   │   │   ├── VenueDetailModal.jsx     # Full venue modal with booking action
│   │   │   ├── ServiceDetailModal.jsx   # Full service modal with booking action
│   │   │   ├── SearchModal.jsx          # Unified instant search dialog
│   │   │   ├── VendorOnboardingModal.jsx# "List Your Services" vendor partner form
│   │   │   └── AuthModal.jsx            # Host login / registration modal
│   │   ├── App.jsx
│   │   ├── index.css                    # Design tokens & typography scale
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## 💻 Running the Application

### 1. Start the Backend API (FastAPI)
```bash
cd backend
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation will be accessible at: `http://localhost:8000/docs`

### 2. Start the Frontend (Vite + React)
```bash
cd frontend
npm install
npm run dev
```
Web application will be accessible at: `http://localhost:5173`

---

## 📡 REST API Summary

| Endpoint | Method | Description |
|---|---|---|
| `/api/health` | GET | Health check status |
| `/api/event-types` | GET | List all event categories (Wedding, Birthday, etc.) |
| `/api/event-types/{slug}` | GET | Specific event category details |
| `/api/service-categories` | GET | Service taxonomy (Venues, Decor, Catering, etc.) |
| `/api/services` | GET | Browse verified services with filters |
| `/api/services/{id}` | GET | Detailed service profile and inclusions |
| `/api/venues` | GET | Venues with guest capacity and city filters |
| `/api/venues/{id}` | GET | Detailed venue specifications |
| `/api/planning-requests` | POST | Submit customized event planning request |
| `/api/planning-requests` | GET | Retrieve user's planned event requests |
| `/api/estimate-cost` | POST | Dynamic cost calculation based on guests & tiers |
| `/api/search` | GET | Unified instant search across all entities |
| `/api/vendor-applications` | POST | Vendor partnership application |
