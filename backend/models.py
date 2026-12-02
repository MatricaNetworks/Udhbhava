from pydantic import BaseModel, EmailStr
from typing import List, Optional

class EventTypeResponse(BaseModel):
    id: int
    slug: str
    name: str
    tagline: Optional[str] = None
    description: Optional[str] = None
    grid_size: str
    image_url: Optional[str] = None
    typical_guest_range: Optional[str] = None
    starting_budget_range: Optional[str] = None
    recommended_services: List[str] = []

class ServiceCategoryResponse(BaseModel):
    id: int
    slug: str
    name: str
    short_description: Optional[str] = None
    full_description: Optional[str] = None
    icon_name: Optional[str] = None
    image_url: Optional[str] = None
    starting_price_display: Optional[str] = None
    starting_price_num: Optional[int] = None

class ServiceResponse(BaseModel):
    id: int
    title: str
    category_slug: str
    provider_name: str
    location: str
    city: str
    short_description: Optional[str] = None
    full_description: Optional[str] = None
    starting_price: int
    price_unit: str
    rating: float
    reviews_count: int
    image_url: Optional[str] = None
    gallery: List[str] = []
    features: List[str] = []
    badge: Optional[str] = None

class VenueResponse(BaseModel):
    id: int
    name: str
    venue_type: str
    location: str
    city: str
    capacity_text: str
    capacity_min: int
    capacity_max: int
    starting_price: int
    price_unit: str
    rating: float
    reviews_count: int
    image_url: Optional[str] = None
    gallery: List[str] = []
    features: List[str] = []
    ideal_for: List[str] = []
    description: Optional[str] = None

class PlanningRequestCreate(BaseModel):
    event_type: str
    event_date: Optional[str] = None
    location: Optional[str] = "Bengaluru"
    guest_count: Optional[int] = 100
    budget_range: Optional[str] = None
    style_vibe: Optional[str] = None
    services_needed: List[str] = []
    venue_preference: Optional[str] = None
    special_notes: Optional[str] = None
    contact_name: str
    contact_email: str
    contact_phone: str
    estimated_total: Optional[int] = 0

class PlanningRequestResponse(BaseModel):
    id: int
    reference_no: str
    event_type: str
    event_date: Optional[str]
    location: Optional[str]
    guest_count: Optional[int]
    budget_range: Optional[str]
    style_vibe: Optional[str]
    services_needed: List[str]
    venue_preference: Optional[str]
    special_notes: Optional[str]
    contact_name: str
    contact_email: str
    contact_phone: str
    estimated_total: Optional[int]
    status: str
    created_at: str

class VendorApplicationCreate(BaseModel):
    business_name: str
    category: str
    city: str
    contact_person: str
    email: str
    phone: str
    portfolio_url: Optional[str] = None
    experience_years: Optional[int] = 1
    description: Optional[str] = None

class CostEstimationRequest(BaseModel):
    event_type: str
    guest_count: int
    selected_services: List[str]
    tier: Optional[str] = "premium" # "essential", "premium", "luxury"

class UserSignUp(BaseModel):
    name: str
    email: EmailStr
    phone: str

class UserSendOTP(BaseModel):
    email: EmailStr
    phone: Optional[str] = None

class VendorSendOTP(BaseModel):
    company_name: str
    email: EmailStr
    phone: str
    category: Optional[str] = "Event Services & Decor"

class UserVerifyOTP(BaseModel):
    email: EmailStr
    otp: str

class PhoneOTPRequest(BaseModel):
    phone: str
