from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class DonationBase(BaseModel):
    donor_name: str
    food_type: str
    quantity: str
    pickup_address: str
    pickup_time: Optional[str] = None # Accepting string for simplicity
    contact_phone: str

class DonationCreate(DonationBase):
    pass

class Donation(DonationBase):
    id: int
    status: str
    class Config:
        from_attributes = True

class VolunteerBase(BaseModel):
    first_name: str
    last_name: str
    email: str
    phone: str
    role: str

class VolunteerCreate(VolunteerBase):
    pass

class Volunteer(VolunteerBase):
    id: int
    class Config:
        from_attributes = True

class NGOBase(BaseModel):
    org_name: str
    contact_person: str
    email: str
    address: str
    needs: str

class NGOCreate(NGOBase):
    pass

class NGO(NGOBase):
    id: int
    class Config:
        from_attributes = True
