import re
from typing import Tuple, List
from datetime import datetime

# Common fraud patterns in Indian financial context
FRAUD_PATTERNS = [
    r"verify.*upi",
    r"winner.*prize",
    r"click.*link",
    r"transfer to .*account",
    r"urgent.*payment",
    r"bank.*suspended",
    r"update.*details",
    r"otp.*required",
    r"congratulations.*won",
    r"claim.*reward",
    r"immediate.*action",
    r"account.*blocked",
    r"security.*breach",
    r"unauthorized.*transaction",
    r"refund.*processing"
]

SUSPICIOUS_MERCHANTS = [
    "unknown_merchant",
    "urgent_payment",
    "prize_claim",
    "verification_service"
]

def check_fraud(text: str, merchant: str = None, amount: float = None) -> Tuple[bool, str, float]:
    """
    Check if transaction text contains fraud patterns.
    Returns: (is_fraud, reason, confidence_score)
    """
    if not text:
        return False, "", 0.0
    
    text_lower = text.lower()
    confidence = 0.0
    reasons = []
    
    # Check text patterns
    for pattern in FRAUD_PATTERNS:
        if re.search(pattern, text_lower, re.IGNORECASE):
            confidence += 0.3
            reasons.append(f"Pattern match: {pattern}")
    
    # Check suspicious merchants
    if merchant and merchant.lower() in SUSPICIOUS_MERCHANTS:
        confidence += 0.4
        reasons.append(f"Suspicious merchant: {merchant}")
    
    # Check for unusual amounts
    if amount:
        if amount > 50000:  # Large amount
            confidence += 0.2
            reasons.append("Large transaction amount")
        elif amount < 1:  # Very small amount (potential test)
            confidence += 0.1
            reasons.append("Very small transaction amount")
    
    # Check for multiple exclamation marks or urgency words
    urgency_words = ["urgent", "immediate", "asap", "now", "quick"]
    urgency_count = sum(1 for word in urgency_words if word in text_lower)
    if urgency_count >= 2:
        confidence += 0.2
        reasons.append("High urgency language")
    
    # Check for multiple exclamation marks
    if text.count('!') >= 3:
        confidence += 0.1
        reasons.append("Excessive punctuation")
    
    is_fraud = confidence >= 0.5
    reason = "; ".join(reasons) if reasons else "No specific pattern detected"
    
    return is_fraud, reason, min(1.0, confidence)

def generate_fraud_alert_message(fraud_reason: str, amount: float, merchant: str) -> str:
    """Generate user-friendly fraud alert message."""
    return f"🚨 FRAUD ALERT: Suspicious transaction detected!\n\n" \
           f"Amount: ₹{amount}\n" \
           f"Merchant: {merchant}\n" \
           f"Reason: {fraud_reason}\n\n" \
           f"Please verify this transaction. If you didn't make this payment, " \
           f"contact your bank immediately."

def should_auto_block(confidence: float, amount: float) -> bool:
    """Determine if transaction should be auto-blocked based on confidence and amount."""
    # Auto-block if high confidence and significant amount
    return confidence >= 0.8 and amount >= 1000

def get_fraud_prevention_tips() -> List[str]:
    """Return list of fraud prevention tips for users."""
    return [
        "Never share your UPI PIN with anyone",
        "Verify merchant details before making payments",
        "Be cautious of urgent payment requests",
        "Don't click on suspicious links in messages",
        "Always verify OTP requests from your bank",
        "Check your account statements regularly",
        "Report suspicious transactions immediately"
    ]
