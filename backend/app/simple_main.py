from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import json
import os
from datetime import datetime, timedelta
import sqlite3
import uuid

# Simple in-memory storage for demo
transactions_db = []
users_db = []
alerts_db = []
groups_db = []

app = FastAPI(title="Peer Coach API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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

# Initialize demo users
def init_demo_users():
    global users_db
    users_db = [
        {"id": "ali", "name": "Ali Ahmed", "role": "Gig Worker", "phone": "+91-9876543210"},
        {"id": "priya", "name": "Priya Sharma", "role": "Student", "phone": "+91-9876543211"},
        {"id": "riya", "name": "Riya Patel", "role": "Freelancer", "phone": "+91-9876543212"},
        {"id": "suresh", "name": "Suresh Kumar", "role": "Driver", "phone": "+91-9876543213"},
        {"id": "meera", "name": "Meera Singh", "role": "Teacher", "phone": "+91-9876543214"}
    ]

# Initialize demo groups
def init_demo_groups():
    global groups_db
    groups_db = [
        {
            "id": "group1",
            "name": "Mumbai Trip Fund",
            "description": "Saving for our annual Mumbai trip",
            "target_amount": 10000,
            "target_date": "2024-03-15",
            "created_by": "ali",
            "members": ["ali", "priya", "riya"],
            "total_saved": 7500,
            "progress": 75
        },
        {
            "id": "group2",
            "name": "Emergency Fund",
            "description": "Building emergency savings together",
            "target_amount": 25000,
            "target_date": "2024-06-01",
            "created_by": "priya",
            "members": ["priya", "suresh", "meera"],
            "total_saved": 12000,
            "progress": 48
        }
    ]

# Load demo transactions
def load_demo_transactions():
    global transactions_db
    try:
        with open('../mock_data/transactions.json', 'r') as f:
            transactions_db = json.load(f)
        print(f"Loaded {len(transactions_db)} demo transactions")
    except Exception as e:
        print(f"Could not load demo transactions: {e}")
        # Create some sample transactions
        transactions_db = [
            {
                "transaction_id": "demo-001",
                "user_id": "ali",
                "timestamp": "2024-01-15T10:00:00",
                "amount": -500,
                "merchant": "Swiggy",
                "category": "food",
                "raw_text": None,
                "source": "demo"
            },
            {
                "transaction_id": "demo-002",
                "user_id": "priya",
                "timestamp": "2024-01-15T11:00:00",
                "amount": -200,
                "merchant": "Uber",
                "category": "transport",
                "raw_text": None,
                "source": "demo"
            }
        ]

# Initialize demo data
init_demo_users()
init_demo_groups()
load_demo_transactions()

# API Endpoints
@app.get("/")
async def root():
    return {"message": "Peer Coach API", "status": "running", "demo_mode": True}

@app.post("/ingest")
async def ingest_transaction(transaction: TransactionCreate):
    """Ingest transaction from external sources"""
    try:
        # Add to transactions
        txn_data = transaction.dict()
        transactions_db.append(txn_data)
        
        # Simple fraud detection
        is_fraud = False
        fraud_reason = None
        if transaction.raw_text:
            fraud_patterns = ["verify", "upi", "winner", "prize", "click", "urgent"]
            if any(pattern in transaction.raw_text.lower() for pattern in fraud_patterns):
                is_fraud = True
                fraud_reason = "Suspicious pattern detected"
        
        if is_fraud:
            alert = {
                "id": str(uuid.uuid4()),
                "user_id": transaction.user_id,
                "type": "fraud",
                "message": f"🚨 FRAUD ALERT: {fraud_reason}",
                "severity": "high",
                "created_at": datetime.now().isoformat()
            }
            alerts_db.append(alert)
        
        # Simple forecast
        user_transactions = [t for t in transactions_db if t["user_id"] == transaction.user_id]
        balance = sum(t["amount"] for t in user_transactions)
        
        forecast = {
            "predictions": [
                {"date": (datetime.now() + timedelta(days=i)).isoformat(), "predicted_balance": balance - (i * 50)}
                for i in range(7)
            ],
            "risk_prob": 0.3 if balance < 1000 else 0.1,
            "confidence": 0.8,
            "method": "simple_demo"
        }
        
        return {
            "ok": True,
            "transaction_id": transaction.transaction_id,
            "fraud_detected": is_fraud,
            "fraud_reason": fraud_reason,
            "forecast": forecast,
            "demo_mode": True
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/dashboard/{user_id}")
async def get_dashboard(user_id: str):
    """Get user dashboard data"""
    try:
        user = next((u for u in users_db if u["id"] == user_id), None)
        if not user:
            user = {"id": user_id, "name": user_id.title(), "role": "User"}
        
        user_transactions = [t for t in transactions_db if t["user_id"] == user_id]
        balance = sum(t["amount"] for t in user_transactions)
        
        # Get last 7 days
        daily_balances = []
        for i in range(7):
            day_transactions = [t for t in user_transactions 
                              if datetime.fromisoformat(t["timestamp"].replace('Z', '+00:00')).date() == 
                                 (datetime.now() - timedelta(days=6-i)).date()]
            day_balance = sum(t["amount"] for t in day_transactions)
            daily_balances.append(day_balance)
        
        # Get recent transactions
        recent_transactions = sorted(user_transactions, key=lambda x: x["timestamp"], reverse=True)[:5]
        
        # Get alerts
        user_alerts = [a for a in alerts_db if a["user_id"] == user_id]
        
        return {
            "user_id": user_id,
            "name": user["name"],
            "balance": balance,
            "daily_balances": daily_balances,
            "recent_transactions": recent_transactions,
            "alerts": user_alerts,
            "demo_mode": True
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/forecast/{user_id}")
async def get_forecast(user_id: str):
    """Get spending forecast for user"""
    try:
        user_transactions = [t for t in transactions_db if t["user_id"] == user_id]
        balance = sum(t["amount"] for t in user_transactions)
        
        forecast = {
            "predictions": [
                {"date": (datetime.now() + timedelta(days=i)).isoformat(), "predicted_balance": balance - (i * 50)}
                for i in range(7)
            ],
            "risk_prob": 0.3 if balance < 1000 else 0.1,
            "confidence": 0.8,
            "method": "simple_demo"
        }
        return forecast
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/alerts/{user_id}")
async def get_alerts(user_id: str):
    """Get user alerts"""
    try:
        user_alerts = [a for a in alerts_db if a["user_id"] == user_id]
        return {"alerts": user_alerts}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/groups")
async def create_group(group: GroupCreate):
    """Create a new savings group"""
    try:
        new_group = {
            "id": str(uuid.uuid4()),
            "name": group.name,
            "description": group.description,
            "target_amount": group.target_amount,
            "target_date": group.target_date,
            "created_by": group.created_by,
            "members": [group.created_by],
            "total_saved": 0,
            "progress": 0
        }
        groups_db.append(new_group)
        return new_group
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/groups")
async def get_groups():
    """Get all groups"""
    return {"groups": groups_db}

@app.get("/groups/{group_id}/leaderboard")
async def get_leaderboard(group_id: str):
    """Get group leaderboard"""
    try:
        group = next((g for g in groups_db if g["id"] == group_id), None)
        if not group:
            raise HTTPException(status_code=404, detail="Group not found")
        
        leaderboard = []
        for member_id in group["members"]:
            user = next((u for u in users_db if u["id"] == member_id), None)
            if user:
                member_transactions = [t for t in transactions_db if t["user_id"] == member_id]
                total_saved = sum(abs(t["amount"]) for t in member_transactions if t["amount"] < 0)
                leaderboard.append({
                    "user_id": member_id,
                    "name": user["name"],
                    "total_saved": total_saved,
                    "streak_days": 7  # Demo value
                })
        
        leaderboard.sort(key=lambda x: x["total_saved"], reverse=True)
        return {"leaderboard": leaderboard}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/users")
async def get_users():
    """Get all users"""
    return {"users": users_db}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
