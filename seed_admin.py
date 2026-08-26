import os
import uuid
import datetime
from dotenv import load_dotenv

load_dotenv()

from app import is_mongo_connected, db, memory_store, hash_password, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD

def seed():
    admin_email = os.environ.get('SUPER_ADMIN_EMAIL', SUPER_ADMIN_EMAIL).strip().lower()
    admin_pass = os.environ.get('SUPER_ADMIN_PASSWORD', SUPER_ADMIN_PASSWORD)

    hashed = hash_password(admin_pass)
    user_data = {
        'id': 'admin-super-01',
        'email': admin_email,
        'name': 'Super Admin',
        'phone': '7310166562',
        'password_hash': hashed,
        'role': 'superadmin',
        'staff_role': 'Manager',
        'is_active': True,
        'created_at': datetime.datetime.utcnow().isoformat()
    }

    if is_mongo_connected:
        existing = db.users.find_one({'email': admin_email})
        if existing:
            db.users.update_one({'email': admin_email}, {'$set': {'password_hash': hashed, 'role': 'superadmin', 'is_active': True}})
            print(f"Updated existing Super Admin credentials in MongoDB Atlas: {admin_email}")
        else:
            db.users.insert_one(user_data)
            print(f"Created new Super Admin in MongoDB Atlas: {admin_email}")
    else:
        print(f"Super Admin credentials initialized for: {admin_email}")

if __name__ == '__main__':
    seed()
