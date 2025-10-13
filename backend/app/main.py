from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from pydantic import BaseModel
from typing import List, Optional
import os
from datetime import datetime
import httpx
import asyncio

from . import models, crud, forecast, fraud

# Database setup
DATABASE_URL = os.getenv("DATABASE_URL", "postgres://demo:demo@localhost:5432/peercoach")
engine = create_engine(DATABASE_URL)
models.Base.metadata.create_all(bind=engine)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

app = FastAPI(title="Peer Coach API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://frontend:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Pydantic models
class TransactionCreate(BaseModel):
    transaction_id: str
    user_id: str
    timestamp: str
    amount: float
    merchant: str
    category: str
    raw_text: Optional[str] = None
    source: str = "manual"

class GroupCreate(BaseModel):
    name: str
    description: str
    target_amount: float
    target_date: str
    created_by: str

class NudgeRequest(BaseModel):
    user_id: str
    message: str
    action_type: str = "save"
    amount: Optional[float] = None

# API Endpoints
@app.get("/")
async def root():
    return {"message": "Peer Coach API", "status": "running", "demo_mode": True}

@app.post("/ingest")
async def ingest_transaction(transaction: TransactionCreate, db=Depends(get_db)):
    """Ingest transaction from external sources (Google Sheets, etc.)"""
    try:
        # Save transaction
        txn_data = transaction.dict()
        saved_txn = crud.save_transaction(db, txn_data)
        
        # Check for fraud
        is_fraud, fraud_reason, confidence = fraud.check_fraud(
            transaction.raw_text or "",
            transaction.merchant,
            transaction.amount
        )
        
        if is_fraud:
            alert = crud.create_alert(
                db, 
                transaction.user_id, 
                "fraud", 
                fraud.generate_fraud_alert_message(fraud_reason, transaction.amount, transaction.merchant),
                "high"
            )
            # In demo mode, also send Telegram alert
            await send_telegram_alert(transaction.user_id, alert.message)
        
        # Generate forecast
        forecast_result = forecast.simple_forecast(transaction.user_id, db)
        
        # Check for low balance risk
        if forecast_result["risk_prob"] > 0.5:
            crud.create_alert(
                db,
                transaction.user_id,
                "low_balance",
                f"Your balance is predicted to go low in the next 7 days. Risk: {forecast_result['risk_prob']*100:.0f}%",
                "medium"
            )
        
        return {
            "ok": True,
            "transaction_id": saved_txn.id,
            "fraud_detected": is_fraud,
            "fraud_reason": fraud_reason if is_fraud else None,
            "forecast": forecast_result,
            "demo_mode": True
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/dashboard/{user_id}")
async def get_dashboard(user_id: str, db=Depends(get_db)):
    """Get user dashboard data"""
    try:
        summary = crud.user_summary(db, user_id)
        forecast_result = forecast.simple_forecast(user_id, db)
        recurring = forecast.detect_recurring_patterns(user_id, db)
        
        return {
            **summary,
            "forecast": forecast_result,
            "recurring_patterns": recurring,
            "demo_mode": True
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/forecast/{user_id}")
async def get_forecast(user_id: str, db=Depends(get_db)):
    """Get spending forecast for user"""
    try:
        return forecast.simple_forecast(user_id, db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/alerts/{user_id}")
async def get_alerts(user_id: str, db=Depends(get_db)):
    """Get user alerts"""
    try:
        alerts = crud.get_user_alerts(db, user_id)
        return {
            "alerts": [
                {
                    "id": a.id,
                    "type": a.alert_type,
                    "message": a.message,
                    "severity": a.severity,
                    "created_at": a.created_at.isoformat(),
                    "is_resolved": a.is_resolved
                } for a in alerts
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/groups")
async def create_group(group: GroupCreate, db=Depends(get_db)):
    """Create a new savings group"""
    try:
        target_date = datetime.fromisoformat(group.target_date)
        new_group = crud.create_group(
            db, 
            group.name, 
            group.description, 
            group.target_amount, 
            target_date, 
            group.created_by
        )
        
        # Auto-join creator
        crud.join_group(db, new_group.id, group.created_by)
        
        return {
            "group_id": new_group.id,
            "name": new_group.name,
            "target_amount": new_group.target_amount,
            "target_date": new_group.target_date.isoformat(),
            "created_by": new_group.created_by
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/groups/{group_id}/join")
async def join_group(group_id: str, user_id: str, db=Depends(get_db)):
    """Join a savings group"""
    try:
        membership = crud.join_group(db, group_id, user_id)
        return {"ok": True, "membership_id": membership.id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/groups/{group_id}/leaderboard")
async def get_leaderboard(group_id: str, db=Depends(get_db)):
    """Get group leaderboard"""
    try:
        leaderboard = crud.get_group_leaderboard(db, group_id)
        return {"leaderboard": leaderboard}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/nudge")
async def send_nudge(nudge: NudgeRequest, db=Depends(get_db)):
    """Send nudge to user via Telegram"""
    try:
        # In demo mode, just log the nudge
        print(f"DEMO NUDGE: {nudge.user_id} - {nudge.message}")
        
        # Create alert for tracking
        crud.create_alert(
            db,
            nudge.user_id,
            "nudge",
            nudge.message,
            "low"
        )
        
        # In real implementation, send via Telegram
        await send_telegram_nudge(nudge.user_id, nudge.message)
        
        return {"ok": True, "demo_mode": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/users")
async def get_users(db=Depends(get_db)):
    """Get all users (for n8n automation)"""
    try:
        users = db.query(models.User).all()
        return {
            "users": [
                {
                    "id": u.id,
                    "name": u.name,
                    "telegram_id": u.telegram_id
                } for u in users
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Helper functions
async def send_telegram_alert(user_id: str, message: str):
    """Send fraud alert via Telegram (demo mode)"""
    token = os.getenv("TELEGRAM_TOKEN")
    if not token or token == "demo_token":
        print(f"DEMO TELEGRAM ALERT to {user_id}: {message}")
        return
    
    # Real Telegram implementation would go here
    pass

async def send_telegram_nudge(user_id: str, message: str):
    """Send nudge via Telegram (demo mode)"""
    token = os.getenv("TELEGRAM_TOKEN")
    if not token or token == "demo_token":
        print(f"DEMO TELEGRAM NUDGE to {user_id}: {message}")
        return
    
    # Real Telegram implementation would go here
    pass

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
