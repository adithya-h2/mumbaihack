from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from .models import User, Transaction, Alert, Group, GroupMembership
from datetime import datetime, timedelta
from typing import List, Optional
import json

def get_user_by_id(db: Session, user_id: str) -> Optional[User]:
    return db.query(User).filter(User.id == user_id).first()

def create_user(db: Session, name: str, phone: str = None, telegram_id: str = None) -> User:
    user = User(name=name, phone=phone, telegram_id=telegram_id)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def save_transaction(db: Session, transaction_data: dict) -> Transaction:
    # Create user if doesn't exist
    user = get_user_by_id(db, transaction_data["user_id"])
    if not user:
        user = create_user(db, name=transaction_data["user_id"])
    
    transaction = Transaction(
        transaction_id=transaction_data["transaction_id"],
        user_id=transaction_data["user_id"],
        timestamp=datetime.fromisoformat(transaction_data["timestamp"].replace('Z', '+00:00')),
        amount=transaction_data["amount"],
        merchant=transaction_data.get("merchant"),
        category=transaction_data.get("category"),
        raw_text=transaction_data.get("raw_text"),
        source=transaction_data.get("source", "manual")
    )
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    return transaction

def get_user_transactions(db: Session, user_id: str, days: int = 30) -> List[Transaction]:
    since = datetime.utcnow() - timedelta(days=days)
    return db.query(Transaction).filter(
        Transaction.user_id == user_id,
        Transaction.timestamp >= since
    ).order_by(desc(Transaction.timestamp)).all()

def get_user_balance(db: Session, user_id: str) -> float:
    result = db.query(func.sum(Transaction.amount)).filter(
        Transaction.user_id == user_id
    ).scalar()
    return result or 0.0

def create_alert(db: Session, user_id: str, alert_type: str, message: str, severity: str = "medium") -> Alert:
    alert = Alert(
        user_id=user_id,
        alert_type=alert_type,
        message=message,
        severity=severity
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert

def get_user_alerts(db: Session, user_id: str, unresolved_only: bool = True) -> List[Alert]:
    query = db.query(Alert).filter(Alert.user_id == user_id)
    if unresolved_only:
        query = query.filter(Alert.is_resolved == False)
    return query.order_by(desc(Alert.created_at)).all()

def create_group(db: Session, name: str, description: str, target_amount: float, 
                target_date: datetime, created_by: str) -> Group:
    group = Group(
        name=name,
        description=description,
        target_amount=target_amount,
        target_date=target_date,
        created_by=created_by
    )
    db.add(group)
    db.commit()
    db.refresh(group)
    return group

def join_group(db: Session, group_id: str, user_id: str) -> GroupMembership:
    membership = GroupMembership(group_id=group_id, user_id=user_id)
    db.add(membership)
    db.commit()
    db.refresh(membership)
    return membership

def get_group_leaderboard(db: Session, group_id: str) -> List[dict]:
    memberships = db.query(GroupMembership).filter(
        GroupMembership.group_id == group_id
    ).join(User).order_by(desc(GroupMembership.total_saved)).all()
    
    leaderboard = []
    for membership in memberships:
        leaderboard.append({
            "user_id": membership.user_id,
            "name": membership.user.name,
            "total_saved": membership.total_saved,
            "streak_days": membership.streak_days
        })
    return leaderboard

def user_summary(db: Session, user_id: str) -> dict:
    user = get_user_by_id(db, user_id)
    if not user:
        user = create_user(db, name=user_id)
    
    balance = get_user_balance(db, user_id)
    transactions = get_user_transactions(db, user_id, 7)
    alerts = get_user_alerts(db, user_id)
    
    # Calculate 7-day trend
    daily_balances = []
    for i in range(7):
        day_start = datetime.utcnow() - timedelta(days=6-i)
        day_end = day_start + timedelta(days=1)
        day_balance = db.query(func.sum(Transaction.amount)).filter(
            Transaction.user_id == user_id,
            Transaction.timestamp >= day_start,
            Transaction.timestamp < day_end
        ).scalar() or 0
        daily_balances.append(day_balance)
    
    return {
        "user_id": user_id,
        "name": user.name,
        "balance": balance,
        "daily_balances": daily_balances,
        "recent_transactions": [
            {
                "amount": t.amount,
                "merchant": t.merchant,
                "category": t.category,
                "timestamp": t.timestamp.isoformat()
            } for t in transactions[:5]
        ],
        "alerts": [
            {
                "type": a.alert_type,
                "message": a.message,
                "severity": a.severity,
                "created_at": a.created_at.isoformat()
            } for a in alerts
        ]
    }
