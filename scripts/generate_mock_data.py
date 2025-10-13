#!/usr/bin/env python3
"""
Mock data generator for Peer Coach demo
Generates sample transactions, users, and groups for testing
"""

import csv
import random
import datetime
import uuid
import json
import os

# Demo users
DEMO_USERS = [
    {"id": "ali", "name": "Ali Ahmed", "role": "Gig Worker", "phone": "+91-9876543210"},
    {"id": "priya", "name": "Priya Sharma", "role": "Student", "phone": "+91-9876543211"},
    {"id": "riya", "name": "Riya Patel", "role": "Freelancer", "phone": "+91-9876543212"},
    {"id": "suresh", "name": "Suresh Kumar", "role": "Driver", "phone": "+91-9876543213"},
    {"id": "meera", "name": "Meera Singh", "role": "Teacher", "phone": "+91-9876543214"}
]

# Transaction categories and merchants
CATEGORIES = {
    "food": ["Swiggy", "Zomato", "McDonald's", "Domino's", "Local Restaurant", "Cafe Coffee Day"],
    "transport": ["Uber", "Ola", "Metro", "Bus", "Auto Rickshaw", "Petrol Pump"],
    "entertainment": ["Netflix", "Amazon Prime", "Movie Theater", "Gaming", "Spotify"],
    "shopping": ["Amazon", "Flipkart", "Myntra", "Big Bazaar", "Local Store"],
    "bills": ["Electricity", "Water", "Internet", "Mobile", "Gas"],
    "income": ["Salary", "Freelance", "Gig Payment", "Refund", "Cashback"],
    "healthcare": ["Pharmacy", "Doctor", "Hospital", "Lab Test"],
    "education": ["Books", "Course", "Tuition", "Stationery"]
}

# Fraud patterns for demo
FRAUD_PATTERNS = [
    "verify your UPI PIN immediately",
    "congratulations you won a prize",
    "click this link to claim reward",
    "urgent payment required",
    "your account will be suspended",
    "update your bank details now",
    "OTP required for verification",
    "unauthorized transaction detected"
]

def generate_transactions(num_days=30, users=None):
    """Generate mock transactions for the specified number of days"""
    if users is None:
        users = DEMO_USERS
    
    transactions = []
    start_date = datetime.datetime.now() - datetime.timedelta(days=num_days)
    
    for user in users:
        user_id = user["id"]
        user_transactions = []
        
        # Generate 1-3 transactions per day
        for day in range(num_days):
            current_date = start_date + datetime.timedelta(days=day)
            num_transactions = random.randint(1, 3)
            
            for _ in range(num_transactions):
                # Determine transaction type
                is_income = random.random() < 0.15  # 15% chance of income
                category = random.choice(list(CATEGORIES.keys()))
                
                if is_income:
                    amount = random.uniform(500, 5000)
                    merchant = random.choice(CATEGORIES["income"])
                else:
                    amount = -random.uniform(50, 2000)  # Negative for expenses
                    merchant = random.choice(CATEGORIES[category])
                
                # Add some fraud patterns occasionally
                raw_text = None
                if random.random() < 0.05:  # 5% chance of fraud pattern
                    raw_text = random.choice(FRAUD_PATTERNS)
                    amount = -random.uniform(100, 1000)  # Fraud transactions are usually expenses
                
                # Generate timestamp within the day
                hour = random.randint(6, 23)
                minute = random.randint(0, 59)
                timestamp = current_date.replace(hour=hour, minute=minute, second=0, microsecond=0)
                
                transaction = {
                    "transaction_id": str(uuid.uuid4()),
                    "user_id": user_id,
                    "timestamp": timestamp.isoformat(),
                    "amount": round(amount, 2),
                    "merchant": merchant,
                    "category": category,
                    "raw_text": raw_text,
                    "source": "demo"
                }
                
                user_transactions.append(transaction)
        
        transactions.extend(user_transactions)
    
    return transactions

def generate_groups():
    """Generate mock savings groups"""
    groups = [
        {
            "id": str(uuid.uuid4()),
            "name": "Mumbai Trip Fund",
            "description": "Saving for our annual Mumbai trip with friends",
            "target_amount": 10000,
            "target_date": (datetime.datetime.now() + datetime.timedelta(days=60)).isoformat(),
            "created_by": "ali",
            "members": ["ali", "priya", "riya"]
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Emergency Fund",
            "description": "Building emergency savings together for financial security",
            "target_amount": 25000,
            "target_date": (datetime.datetime.now() + datetime.timedelta(days=120)).isoformat(),
            "created_by": "priya",
            "members": ["priya", "suresh", "meera"]
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Festival Savings",
            "description": "Saving for Diwali celebrations and gifts",
            "target_amount": 5000,
            "target_date": (datetime.datetime.now() + datetime.timedelta(days=30)).isoformat(),
            "created_by": "riya",
            "members": ["riya", "ali"]
        }
    ]
    return groups

def save_to_csv(data, filename):
    """Save data to CSV file"""
    if not data:
        return
    
    with open(filename, 'w', newline='', encoding='utf-8') as csvfile:
        fieldnames = data[0].keys()
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(data)

def save_to_json(data, filename):
    """Save data to JSON file"""
    with open(filename, 'w', encoding='utf-8') as jsonfile:
        json.dump(data, jsonfile, indent=2, ensure_ascii=False)

def generate_google_sheets_data():
    """Generate data formatted for Google Sheets import"""
    transactions = generate_transactions(30)
    
    # Format for Google Sheets
    sheets_data = []
    for txn in transactions:
        sheets_data.append({
            "transaction_id": txn["transaction_id"],
            "user_id": txn["user_id"],
            "timestamp": txn["timestamp"],
            "amount": txn["amount"],
            "merchant": txn["merchant"],
            "category": txn["category"],
            "raw_text": txn["raw_text"] or "",
            "source": txn["source"]
        })
    
    return sheets_data

def main():
    """Main function to generate all mock data"""
    print("🚀 Generating mock data for Peer Coach demo...")
    
    # Create output directory
    os.makedirs("mock_data", exist_ok=True)
    
    # Generate transactions
    print("📊 Generating transactions...")
    transactions = generate_transactions(30)
    save_to_csv(transactions, "mock_data/transactions.csv")
    save_to_json(transactions, "mock_data/transactions.json")
    
    # Generate Google Sheets data
    print("📋 Generating Google Sheets data...")
    sheets_data = generate_google_sheets_data()
    save_to_csv(sheets_data, "mock_data/google_sheets_import.csv")
    
    # Generate users
    print("👥 Generating users...")
    save_to_json(DEMO_USERS, "mock_data/users.json")
    
    # Generate groups
    print("👥 Generating groups...")
    groups = generate_groups()
    save_to_json(groups, "mock_data/groups.json")
    
    # Generate sample API calls
    print("🔌 Generating sample API calls...")
    sample_calls = []
    for txn in transactions[:5]:  # First 5 transactions
        sample_calls.append({
            "method": "POST",
            "url": "http://localhost:8000/ingest",
            "headers": {"Content-Type": "application/json"},
            "body": txn
        })
    
    save_to_json(sample_calls, "mock_data/sample_api_calls.json")
    
    print("✅ Mock data generation complete!")
    print(f"📁 Files saved in 'mock_data/' directory:")
    print("   - transactions.csv/json: All transaction data")
    print("   - google_sheets_import.csv: Ready for Google Sheets import")
    print("   - users.json: Demo user profiles")
    print("   - groups.json: Sample savings groups")
    print("   - sample_api_calls.json: Example API calls for testing")
    
    # Print summary
    print(f"\n📈 Summary:")
    print(f"   - {len(transactions)} transactions generated")
    print(f"   - {len(DEMO_USERS)} users")
    print(f"   - {len(groups)} groups")
    print(f"   - {len([t for t in transactions if t['raw_text']])} fraud patterns included")

if __name__ == "__main__":
    main()
