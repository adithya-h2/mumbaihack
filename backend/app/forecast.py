import datetime
from typing import List, Dict
from sqlalchemy.orm import Session
from .crud import get_user_transactions, get_user_balance

def simple_forecast(user_id: str, db: Session) -> Dict:
    """
    Simple moving average forecast for demo purposes.
    In production, this would use more sophisticated ML models.
    """
    # Get last 7 days of transactions
    transactions = get_user_transactions(user_id, db, days=7)
    
    if not transactions:
        # Demo mode: return mock forecast
        today = datetime.date.today()
        preds = []
        base_balance = 1000.0  # Demo base balance
        
        for i in range(7):
            date = today + datetime.timedelta(days=i)
            # Simple trend: decrease by 50 per day
            predicted_balance = max(0, base_balance - (i * 50))
            preds.append({
                "date": date.isoformat(),
                "predicted_balance": round(predicted_balance, 2)
            })
        
        return {
            "predictions": preds,
            "risk_prob": 0.3,  # 30% risk of low balance
            "confidence": 0.7,
            "method": "demo_moving_average"
        }
    
    # Calculate actual moving average from real data
    daily_amounts = {}
    for txn in transactions:
        day = txn.timestamp.date()
        if day not in daily_amounts:
            daily_amounts[day] = 0
        daily_amounts[day] += txn.amount
    
    # Get sorted dates
    dates = sorted(daily_amounts.keys())
    if len(dates) < 3:
        # Not enough data, use demo mode
        return simple_forecast(user_id, db)
    
    # Calculate 3-day moving average
    recent_amounts = [daily_amounts[d] for d in dates[-3:]]
    avg_daily = sum(recent_amounts) / len(recent_amounts)
    
    # Generate 7-day forecast
    current_balance = get_user_balance(user_id, db)
    today = datetime.date.today()
    preds = []
    
    for i in range(7):
        date = today + datetime.timedelta(days=i)
        # Predict balance based on average daily change
        predicted_balance = current_balance + (avg_daily * (i + 1))
        preds.append({
            "date": date.isoformat(),
            "predicted_balance": round(max(0, predicted_balance), 2)
        })
    
    # Calculate risk probability
    min_balance = min([p["predicted_balance"] for p in preds])
    risk_prob = max(0, min(0.9, (1000 - min_balance) / 1000)) if min_balance < 1000 else 0.1
    
    return {
        "predictions": preds,
        "risk_prob": round(risk_prob, 2),
        "confidence": 0.8 if len(dates) >= 5 else 0.6,
        "method": "moving_average",
        "avg_daily_change": round(avg_daily, 2)
    }

def detect_recurring_patterns(user_id: str, db: Session) -> List[Dict]:
    """
    Simple rule-based recurring transaction detection.
    In production, this would use ML clustering or pattern recognition.
    """
    transactions = get_user_transactions(user_id, db, days=30)
    
    # Group by merchant and amount
    patterns = {}
    for txn in transactions:
        key = f"{txn.merchant}_{txn.amount}"
        if key not in patterns:
            patterns[key] = []
        patterns[key].append(txn.timestamp)
    
    recurring = []
    for key, timestamps in patterns.items():
        if len(timestamps) >= 2:
            merchant, amount = key.split('_', 1)
            recurring.append({
                "merchant": merchant,
                "amount": float(amount),
                "frequency": "weekly",  # Simplified
                "next_expected": (max(timestamps) + datetime.timedelta(days=7)).isoformat(),
                "confidence": min(0.9, len(timestamps) / 4)
            })
    
    return recurring
