from sqlalchemy import Column, Integer, String, DateTime
from .database import Base
from datetime import datetime

class Donation(Base):
    __tablename__ = "donations"
    id = Column(Integer, primary_key=True, index=True)
    donor_name = Column(String, index=True)
    food_type = Column(String)
    quantity = Column(String)
    pickup_address = Column(String)
    pickup_time = Column(DateTime, nullable=True) # Changed to nullable for simplicity with string inputs
    contact_phone = Column(String)
    status = Column(String, default="Pending") # Pending, Picked Up, Delivered

class Volunteer(Base):
    __tablename__ = "volunteers"
    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String)
    last_name = Column(String)
    email = Column(String, unique=True, index=True)
    phone = Column(String)
    role = Column(String)
    # Password would be here in real app

class NGO(Base):
    __tablename__ = "ngos"
    id = Column(Integer, primary_key=True, index=True)
    org_name = Column(String, unique=True, index=True)
    contact_person = Column(String)
    email = Column(String, unique=True)
    address = Column(String)
    needs = Column(String)
