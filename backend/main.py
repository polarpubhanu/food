from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from . import models, schemas, database
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI()

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serves static files (Frontend integration)
# Mount the root to serve index.html and other static assets
app.mount("/", StaticFiles(directory=".", html=True), name="static")

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/api/donate", response_model=schemas.Donation)
def create_donation(donation: schemas.DonationCreate, db: Session = Depends(get_db)):
    db_donation = models.Donation(**donation.dict())
    db.add(db_donation)
    db.commit()
    db.refresh(db_donation)
    return db_donation

@app.get("/api/donations", response_model=List[schemas.Donation])
def read_donations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    donations = db.query(models.Donation).offset(skip).limit(limit).all()
    return donations

@app.post("/api/volunteer", response_model=schemas.Volunteer)
def create_volunteer(volunteer: schemas.VolunteerCreate, db: Session = Depends(get_db)):
    db_volunteer = models.Volunteer(**volunteer.dict())
    db.add(db_volunteer)
    db.commit()
    db.refresh(db_volunteer)
    return db_volunteer

@app.post("/api/ngo-request", response_model=schemas.NGO)
def create_ngo(ngo: schemas.NGOCreate, db: Session = Depends(get_db)):
    db_ngo = models.NGO(**ngo.dict())
    db.add(db_ngo)
    db.commit()
    db.refresh(db_ngo)
    return db_ngo

@app.get("/api/stats")
def read_stats(db: Session = Depends(get_db)):
    donation_count = db.query(models.Donation).count()
    volunteer_count = db.query(models.Volunteer).count()
    # Simple logic for "Meals Served" (e.g., 1 donation = 10 meals on avg)
    meals_served = donation_count * 25 
    kg_saved = donation_count * 5
    return {
        "meals_served": f"{meals_served}+",
        "kg_rescued": f"{kg_saved}kg+",
        "active_volunteers": f"{volunteer_count}+"
    }
