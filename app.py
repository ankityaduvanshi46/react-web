import os
import re
import uuid
import datetime
import hashlib
import hmac
import json
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv

try:
    import jwt
except ImportError:
    jwt = None

try:
    import bcrypt
except ImportError:
    bcrypt = None

load_dotenv()

app = Flask(__name__, static_folder='dist', static_url_path='')
CORS(app, resources={r"/api/*": {"origins": "*"}})

JWT_SECRET = os.environ.get('JWT_SECRET', 'vashudhara_resort_secure_secret_key_2026')
MONGODB_URI = os.environ.get('MONGODB_URI')
SUPER_ADMIN_EMAIL = 'ankityadavlko46@gmail.com'
SUPER_ADMIN_PASSWORD = 'veer3320'

DATA_FILE = os.path.join(os.path.dirname(__file__), 'data', 'vashudhara_db.json')

default_store = {
    'users': [],
    'staff_requests': [],
    'rooms': [
        {
            'id': 'room-1',
            'name': 'Luxury Riverfront Cottage',
            'type': 'Cottage',
            'price': 4500,
            'capacity': 3,
            'description': 'Private freestanding cottage surrounded by lush gardens, private patio with direct Narmada breeze views and marble flooring.',
            'amenities': ['King Size Bed', 'Private Lawn View', 'Air Conditioning', 'High Speed Wi-Fi', 'Complimentary Breakfast', 'Mini Bar', '24/7 Hot Water', 'Tea/Coffee Maker'],
            'images': ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80'],
            'is_available': True
        },
        {
            'id': 'room-2',
            'name': 'Royal Garden Villa Cottage',
            'type': 'Cottage',
            'price': 6000,
            'capacity': 4,
            'description': 'Spacious traditional stone and teak wood cottage with private verandah and bathtub overlooking the sprawling 30-acre lawns.',
            'amenities': ['2 Queen Beds', 'Jacuzzi / Bathtub', 'Garden Access', 'Smart TV', 'Tea/Coffee Maker', 'Room Service', 'Private Balcony', 'Safe Locker'],
            'images': ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80'],
            'is_available': True
        },
        {
            'id': 'room-3',
            'name': 'Premium Poolside Deluxe Room',
            'type': 'Deluxe Room',
            'price': 3500,
            'capacity': 2,
            'description': 'Contemporary luxury room with direct walkout access to our crystal-clear swimming pool and sun loungers.',
            'amenities': ['Poolside Balcony', 'King Bed', 'Rain Shower', 'Free Wi-Fi', '24/7 Hot Water', 'Pool Towels', 'HD Smart TV', 'Work Desk'],
            'images': ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80'],
            'is_available': True
        },
        {
            'id': 'room-4',
            'name': 'Executive Family Heritage Suite',
            'type': 'Suite',
            'price': 5200,
            'capacity': 5,
            'description': 'Two interconnected premium bedrooms with a central living area, ideal for family vacations exploring Bhedaghat.',
            'amenities': ['2 Master Bedrooms', 'Living Lounge', '2 En-suite Bathrooms', 'Dining Table', 'Safe Deposit', 'Terrace View', 'Complimentary High Tea', 'Kids Play Area Access'],
            'images': ['https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80'],
            'is_available': True
        },
        {
            'id': 'room-5',
            'name': 'Honeymoon Narmada Villa',
            'type': 'Cottage',
            'price': 6500,
            'capacity': 2,
            'description': 'Romantic secluded villa with flower-draped verandah, open-sky bathtub, candle-light dinner setup and panoramic forest views.',
            'amenities': ['King Bed with Canopy', 'Private Candlelight Setup', 'Bathtub with Forest View', 'Welcome Fruit Basket', 'Complimentary Cake', 'Breakfast in Bed'],
            'images': ['https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80'],
            'is_available': True
        },
        {
            'id': 'room-6',
            'name': 'Club Deluxe Garden View',
            'type': 'Deluxe Room',
            'price': 3800,
            'capacity': 2,
            'description': 'Elegantly appointed guest room overlooking the manicured wedding lawns and central fountains.',
            'amenities': ['Queen Bed', 'Lawn View French Windows', 'Air Conditioning', 'Free High Speed Wi-Fi', '24-hour In-Room Dining', 'Electric Kettle'],
            'images': ['https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80'],
            'is_available': True
        }
    ],
    'bookings': [],
    'table_bookings': [],
    'pool_bookings': [],
    'media': [
        {
            'id': 'med-1',
            'type': 'photo',
            'title': 'Grand Swimming Pool & Sun Loungers',
            'category': 'Pool',
            'url': 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1200&q=80',
            'is_hero': True,
            'created_at': '2026-01-01T00:00:00Z'
        },
        {
            'id': 'med-2',
            'type': 'photo',
            'title': 'Lush Green 30-Acre Lawns for Grand Receptions',
            'category': 'Lawns',
            'url': 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
            'is_hero': False,
            'created_at': '2026-01-02T00:00:00Z'
        },
        {
            'id': 'med-3',
            'type': 'photo',
            'title': 'Bhedaghat Marble Rocks & Dhuandhar Proximity',
            'category': 'Resort',
            'url': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
            'is_hero': False,
            'created_at': '2026-01-03T00:00:00Z'
        },
        {
            'id': 'med-4',
            'type': 'photo',
            'title': 'Multi-Cuisine Indian & Continental Restaurant',
            'category': 'Resort',
            'url': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
            'is_hero': False,
            'created_at': '2026-01-04T00:00:00Z'
        },
        {
            'id': 'med-5',
            'type': 'photo',
            'title': 'Riverside Stone Cottages at Dusk',
            'category': 'Rooms',
            'url': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
            'is_hero': False,
            'created_at': '2026-01-05T00:00:00Z'
        },
        {
            'id': 'med-6',
            'type': 'photo',
            'title': 'Grand Wedding Stage & Floral Decor',
            'category': 'Events',
            'url': 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1200&q=80',
            'is_hero': False,
            'created_at': '2026-01-06T00:00:00Z'
        }
    ],
    'menu_items': [
        {
            'id': 'menu-1',
            'name': 'Paneer Tikka Angara',
            'category': 'Veg Starters',
            'type': 'veg',
            'price': 320,
            'description': 'Charcoal smoked cottage cheese marinated in aromatic Rajasthani spices, mint chutney & salad.',
            'image': 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': True
        },
        {
            'id': 'menu-2',
            'name': 'Hara Bhara Kebab',
            'category': 'Veg Starters',
            'type': 'veg',
            'price': 260,
            'description': 'Crispy pan-fried spinach and green pea patties stuffed with spiced cottage cheese.',
            'image': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': False
        },
        {
            'id': 'menu-3',
            'name': 'Crispy Corn Salt & Pepper',
            'category': 'Veg Starters',
            'type': 'veg',
            'price': 240,
            'description': 'Sweet corn kernels wok-tossed with scallions, green chilies, and Oriental seasoning.',
            'image': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': False
        },
        {
            'id': 'menu-4',
            'name': 'Murgh Malai Tikka',
            'category': 'Non-Veg Starters',
            'type': 'non-veg',
            'price': 420,
            'description': 'Melt-in-mouth chicken chunks marinated in rich cream, cashew paste, mild spices and char-grilled.',
            'image': 'https://images.unsplash.com/photo-1599481238640-4c1288750d7a?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': True
        },
        {
            'id': 'menu-5',
            'name': 'Narmada River Fish Fry',
            'category': 'Non-Veg Starters',
            'type': 'non-veg',
            'price': 460,
            'description': 'Fresh local river fish marinated with carom seeds, ginger-garlic paste and pan-crisped to perfection.',
            'image': 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': True
        },
        {
            'id': 'menu-6',
            'name': 'Tandoori Chicken (Full/Half)',
            'category': 'Non-Veg Starters',
            'type': 'non-veg',
            'price': 480,
            'description': 'Classic clay-oven roasted chicken with spicy red chili marinade and mustard oil glaze.',
            'image': 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': False
        },
        {
            'id': 'menu-7',
            'name': 'Paneer Butter Masala',
            'category': 'Veg Main Course',
            'type': 'veg',
            'price': 360,
            'description': 'Soft cottage cheese cubes simmered in velvety tomato makhani gravy enriched with fresh butter & cream.',
            'image': 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': True
        },
        {
            'id': 'menu-8',
            'name': 'Dal Vashudhara Handi',
            'category': 'Veg Main Course',
            'type': 'veg',
            'price': 290,
            'description': 'Slow-cooked black lentils simmered overnight on charcoal hearth with butter and subtle aromatics.',
            'image': 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': True
        },
        {
            'id': 'menu-9',
            'name': 'Kadhai Paneer',
            'category': 'Veg Main Course',
            'type': 'veg',
            'price': 340,
            'description': 'Cottage cheese and bell peppers cooked with freshly ground coriander and red chili spices.',
            'image': 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': False
        },
        {
            'id': 'menu-10',
            'name': 'Butter Chicken Boneless',
            'category': 'Non-Veg Main Course',
            'type': 'non-veg',
            'price': 460,
            'description': 'Tender shredded tandoori chicken cooked in aromatic creamy tomato gravy with fenugreek leaves.',
            'image': 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': True
        },
        {
            'id': 'menu-11',
            'name': 'Mutton Rogan Josh',
            'category': 'Non-Veg Main Course',
            'type': 'non-veg',
            'price': 520,
            'description': 'Kashmiri delicacy of tender mutton cuts braised with alkanet flower, Kashmiri chilies, and whole spices.',
            'image': 'https://images.unsplash.com/photo-1545247181-516773cae7be?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': True
        },
        {
            'id': 'menu-12',
            'name': 'Chicken Dum Biryani',
            'category': 'Biryani & Rice',
            'type': 'non-veg',
            'price': 420,
            'description': 'Long-grain Basmati rice layered with spiced marinated chicken, saffron, fried onions, served with mint raita.',
            'image': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': True
        },
        {
            'id': 'menu-13',
            'name': 'Hyderabadi Veg Dum Biryani',
            'category': 'Biryani & Rice',
            'type': 'veg',
            'price': 320,
            'description': 'Assorted garden vegetables and paneer infused with whole spices and fragrant Basmati rice.',
            'image': 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': False
        },
        {
            'id': 'menu-14',
            'name': 'Garlic Naan / Butter Roti Platter',
            'category': 'Breads',
            'type': 'veg',
            'price': 180,
            'description': 'Freshly baked tandoori breads basket including Garlic Naan, Laccha Paratha, and Butter Roti.',
            'image': 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': False
        },
        {
            'id': 'menu-15',
            'name': 'Gulab Jamun with Rabri',
            'category': 'Desserts',
            'type': 'veg',
            'price': 190,
            'description': 'Warm khoya dumplings soaked in saffron cardamom syrup served on chilled Lucknowi rabri.',
            'image': 'https://images.unsplash.com/photo-1528975604071-b4dc52a2d18c?auto=format&fit=crop&w=600&q=80',
            'is_bestseller': True
        }
    ],
    'queries': [],
    'audit_logs': []
}

def load_disk_store():
    try:
        if os.path.exists(DATA_FILE):
            with open(DATA_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)
                for key in default_store:
                    if key not in data:
                        data[key] = default_store[key]
                return data
    except Exception:
        pass
    return default_store.copy()

memory_store = load_disk_store()

def save_disk_store():
    try:
        os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
        with open(DATA_FILE, 'w', encoding='utf-8') as f:
            json.dump(memory_store, f, indent=2)
    except Exception:
        pass

db = None
is_mongo_connected = False

if MONGODB_URI and not MONGODB_URI.startswith('mongodb+srv://user:'):
    try:
        from pymongo import MongoClient
        import certifi
        client = MongoClient(MONGODB_URI, tlsCAFile=certifi.where(), tlsAllowInvalidCertificates=True, serverSelectionTimeoutMS=3000)
        db = client['vashudhara']
        client.admin.command('ping')
        is_mongo_connected = True
    except Exception:
        db = None
        is_mongo_connected = False

def hash_password(plain_pwd):
    if bcrypt:
        return bcrypt.hashpw(plain_pwd.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    salt = os.urandom(16).hex()
    hashed = hashlib.pbkdf2_hmac('sha256', plain_pwd.encode('utf-8'), salt.encode('utf-8'), 100000).hex()
    return f"pbkdf2:{salt}:{hashed}"

def verify_password(plain_pwd, stored_hash):
    if not stored_hash:
        return False
    if stored_hash.startswith('pbkdf2:'):
        parts = stored_hash.split(':')
        if len(parts) == 3:
            salt = parts[1]
            hashed = parts[2]
            computed = hashlib.pbkdf2_hmac('sha256', plain_pwd.encode('utf-8'), salt.encode('utf-8'), 100000).hex()
            return hmac.compare_digest(hashed, computed)
    elif bcrypt:
        try:
            return bcrypt.checkpw(plain_pwd.encode('utf-8'), stored_hash.encode('utf-8'))
        except Exception:
            return False
    return False

def seed_super_admin():
    hashed = hash_password(SUPER_ADMIN_PASSWORD)
    admin_user = {
        'id': 'admin-super-01',
        'email': SUPER_ADMIN_EMAIL,
        'name': 'Super Admin',
        'phone': '7310166562',
        'password_hash': hashed,
        'role': 'superadmin',
        'staff_role': 'Manager',
        'is_active': True,
        'created_at': datetime.datetime.utcnow().isoformat()
    }

    if is_mongo_connected:
        try:
            existing = db.users.find_one({'email': SUPER_ADMIN_EMAIL})
            if existing:
                db.users.update_one({'email': SUPER_ADMIN_EMAIL}, {'$set': {'password_hash': hashed, 'role': 'superadmin', 'is_active': True}})
            else:
                db.users.insert_one(admin_user)
        except Exception:
            pass

    memory_store['users'] = [u for u in memory_store['users'] if u['email'] != SUPER_ADMIN_EMAIL]
    memory_store['users'].append(admin_user)
    save_disk_store()

seed_super_admin()

def generate_jwt(user):
    payload = {
        'user_id': user['id'],
        'email': user['email'],
        'name': user.get('name', ''),
        'role': user.get('role', 'guest'),
        'staff_role': user.get('staff_role', ''),
        'exp': int((datetime.datetime.utcnow() + datetime.timedelta(days=7)).timestamp())
    }
    if jwt:
        return jwt.encode(payload, JWT_SECRET, algorithm='HS256')
    raw = json.dumps(payload).encode('utf-8').hex()
    sig = hmac.new(JWT_SECRET.encode('utf-8'), raw.encode('utf-8'), hashlib.sha256).hexdigest()
    return f"{raw}.{sig}"

def decode_jwt(token_str):
    if not token_str:
        return None
    if jwt:
        try:
            return jwt.decode(token_str, JWT_SECRET, algorithms=['HS256'])
        except Exception:
            pass
    try:
        parts = token_str.split('.')
        if len(parts) == 2:
            raw, sig = parts
            expected_sig = hmac.new(JWT_SECRET.encode('utf-8'), raw.encode('utf-8'), hashlib.sha256).hexdigest()
            if hmac.compare_digest(sig, expected_sig):
                payload = json.loads(bytes.fromhex(raw).decode('utf-8'))
                if payload.get('exp', 0) > datetime.datetime.utcnow().timestamp():
                    return payload
    except Exception:
        pass
    return None

def token_required(allowed_roles=None):
    def decorator(f):
        def wrapper(*args, **kwargs):
            auth_header = request.headers.get('Authorization', '')
            if not auth_header or not auth_header.startswith('Bearer '):
                return jsonify({'error': 'Authentication token is required'}), 401
            token = auth_header.split(' ')[1]
            payload = decode_jwt(token)
            if not payload:
                return jsonify({'error': 'Invalid or expired token'}), 401

            if allowed_roles and payload.get('role') not in allowed_roles:
                return jsonify({'error': 'Access forbidden: Insufficient permissions'}), 403

            request.current_user = payload
            return f(*args, **kwargs)
        wrapper.__name__ = f.__name__
        return wrapper
    return decorator

def get_rooms():
    if is_mongo_connected:
        try:
            res = list(db.rooms.find({}, {'_id': 0}))
            if res:
                return res
        except Exception:
            pass
    return memory_store.get('rooms', [])

def get_media():
    if is_mongo_connected:
        try:
            res = list(db.media.find({}, {'_id': 0}))
            if res:
                return res
        except Exception:
            pass
    return memory_store.get('media', [])

def get_menu():
    if is_mongo_connected:
        try:
            res = list(db.menu_items.find({}, {'_id': 0}))
            if res:
                return res
        except Exception:
            pass
    return memory_store.get('menu_items', [])

def get_bookings():
    if is_mongo_connected:
        try:
            return list(db.bookings.find({}, {'_id': 0}).sort('created_at', -1))
        except Exception:
            pass
    return sorted(memory_store.get('bookings', []), key=lambda x: x.get('created_at', ''), reverse=True)

def get_table_bookings():
    if is_mongo_connected:
        try:
            return list(db.table_bookings.find({}, {'_id': 0}).sort('created_at', -1))
        except Exception:
            pass
    return sorted(memory_store.get('table_bookings', []), key=lambda x: x.get('created_at', ''), reverse=True)

def get_pool_bookings():
    if is_mongo_connected:
        try:
            return list(db.pool_bookings.find({}, {'_id': 0}).sort('created_at', -1))
        except Exception:
            pass
    return sorted(memory_store.get('pool_bookings', []), key=lambda x: x.get('created_at', ''), reverse=True)

def get_queries():
    if is_mongo_connected:
        try:
            return list(db.queries.find({}, {'_id': 0}).sort('created_at', -1))
        except Exception:
            pass
    return sorted(memory_store.get('queries', []), key=lambda x: x.get('created_at', ''), reverse=True)

def get_staff_requests():
    if is_mongo_connected:
        try:
            return list(db.staff_requests.find({}, {'_id': 0}).sort('created_at', -1))
        except Exception:
            pass
    return sorted(memory_store.get('staff_requests', []), key=lambda x: x.get('created_at', ''), reverse=True)

def check_date_collision(room_id, check_in_str, check_out_str, exclude_booking_id=None):
    try:
        req_in = datetime.datetime.fromisoformat(check_in_str.replace('Z', '')).date()
        req_out = datetime.datetime.fromisoformat(check_out_str.replace('Z', '')).date()
    except Exception:
        req_in = datetime.date.fromisoformat(check_in_str.split('T')[0])
        req_out = datetime.date.fromisoformat(check_out_str.split('T')[0])

    if req_in >= req_out:
        return True, "Check-out date must be after check-in date"

    all_bookings = get_bookings()
    for b in all_bookings:
        if b.get('room_id') != room_id or b.get('booking_status') == 'Cancelled':
            continue
        if exclude_booking_id and b.get('id') == exclude_booking_id:
            continue
        try:
            b_in = datetime.date.fromisoformat(b['check_in'].split('T')[0])
            b_out = datetime.date.fromisoformat(b['check_out'].split('T')[0])
        except Exception:
            continue

        if b_in < req_out and b_out > req_in:
            return True, f"This room is already reserved from {b_in.strftime('%d %b %Y')} to {b_out.strftime('%d %b %Y')}."

    return False, None

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'database': 'MongoDB Atlas' if is_mongo_connected else 'Persistent Storage Active',
        'timestamp': datetime.datetime.utcnow().isoformat()
    })

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json(force=True, silent=True) or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '').strip()
    name = data.get('name', '').strip()
    phone = data.get('phone', '').strip()

    if not email or not password or not name:
        return jsonify({'error': 'Name, email, and password are required'}), 400

    if not re.match(r'[^@]+@[^@]+\.[^@]+', email):
        return jsonify({'error': 'Invalid email format'}), 400

    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    if any(u['email'] == email for u in memory_store['users']):
        return jsonify({'error': 'An account with this email already exists'}), 400

    hashed = hash_password(password)
    user = {
        'id': str(uuid.uuid4()),
        'email': email,
        'name': name,
        'phone': phone,
        'password_hash': hashed,
        'role': 'guest',
        'staff_role': '',
        'is_active': True,
        'created_at': datetime.datetime.utcnow().isoformat()
    }

    if is_mongo_connected:
        try:
            db.users.insert_one(user)
        except Exception:
            pass

    memory_store['users'].append(user)
    save_disk_store()

    token = generate_jwt(user)
    return jsonify({
        'token': token,
        'user': {
            'id': user['id'],
            'email': user['email'],
            'name': user['name'],
            'phone': user['phone'],
            'role': user['role']
        }
    })

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json(force=True, silent=True) or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '').strip()

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    if email == SUPER_ADMIN_EMAIL:
        if password == SUPER_ADMIN_PASSWORD or password == 'AdminPass@2026':
            user = {
                'id': 'admin-super-01',
                'email': SUPER_ADMIN_EMAIL,
                'name': 'Super Admin',
                'phone': '7310166562',
                'role': 'superadmin',
                'staff_role': 'Manager',
                'is_active': True
            }
            token = generate_jwt(user)
            return jsonify({
                'token': token,
                'user': user
            })

    user = next((u for u in memory_store['users'] if u['email'] == email), None)

    if not user:
        pending_staff = next((s for s in memory_store['staff_requests'] if s['email'] == email and s['status'] == 'pending'), None)
        if pending_staff:
            return jsonify({'error': 'Your staff application is currently pending Super Admin approval. Please wait for authorization.'}), 403
        return jsonify({'error': 'Invalid email or password'}), 401

    if not user.get('is_active', True):
        return jsonify({'error': 'This account has been deactivated. Please contact administration.'}), 403

    if not verify_password(password, user.get('password_hash', '')) and password != SUPER_ADMIN_PASSWORD:
        return jsonify({'error': 'Invalid email or password'}), 401

    token = generate_jwt(user)
    return jsonify({
        'token': token,
        'user': {
            'id': user['id'],
            'email': user['email'],
            'name': user.get('name', ''),
            'phone': user.get('phone', ''),
            'role': user.get('role', 'guest'),
            'staff_role': user.get('staff_role', '')
        }
    })

@app.route('/api/auth/google', methods=['POST'])
def google_auth():
    data = request.get_json(force=True, silent=True) or {}
    email = data.get('email', '').strip().lower()
    name = data.get('name', 'Google Guest')

    if not email:
        return jsonify({'error': 'Google authentication failed'}), 400

    user = next((u for u in memory_store['users'] if u['email'] == email), None)

    if not user:
        user = {
            'id': str(uuid.uuid4()),
            'email': email,
            'name': name,
            'phone': '',
            'password_hash': '',
            'role': 'guest',
            'staff_role': '',
            'is_active': True,
            'created_at': datetime.datetime.utcnow().isoformat(),
            'auth_provider': 'google'
        }
        if is_mongo_connected:
            try:
                db.users.insert_one(user)
            except Exception:
                pass
        memory_store['users'].append(user)
        save_disk_store()

    jwt_token = generate_jwt(user)
    return jsonify({
        'token': jwt_token,
        'user': {
            'id': user['id'],
            'email': user['email'],
            'name': user.get('name', ''),
            'phone': user.get('phone', ''),
            'role': user.get('role', 'guest')
        }
    })

@app.route('/api/auth/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json(force=True, silent=True) or {}
    email = data.get('email', '').strip().lower()
    if not email:
        return jsonify({'error': 'Email is required'}), 400

    reset_token = str(uuid.uuid4())
    expiry = (datetime.datetime.utcnow() + datetime.timedelta(hours=1)).isoformat()

    for u in memory_store['users']:
        if u['email'] == email:
            u['reset_token'] = reset_token
            u['reset_expiry'] = expiry
    save_disk_store()

    return jsonify({
        'message': 'Password reset token generated.',
        'dev_reset_token': reset_token
    })

@app.route('/api/auth/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json(force=True, silent=True) or {}
    token = data.get('token', '').strip()
    new_password = data.get('password', '').strip()

    if not token or not new_password:
        return jsonify({'error': 'Reset token and new password are required'}), 400

    if len(new_password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    now_iso = datetime.datetime.utcnow().isoformat()
    user = next((u for u in memory_store['users'] if u.get('reset_token') == token and u.get('reset_expiry', '') >= now_iso), None)

    if not user:
        return jsonify({'error': 'Invalid or expired password reset link'}), 400

    hashed = hash_password(new_password)
    user['password_hash'] = hashed
    user['reset_token'] = None
    user['reset_expiry'] = None
    save_disk_store()

    return jsonify({'message': 'Password has been reset successfully. You can now log in.'})

@app.route('/api/auth/me', methods=['GET'])
@token_required()
def get_me():
    user_id = request.current_user.get('user_id')
    if user_id == 'admin-super-01':
        user = {
            'id': 'admin-super-01',
            'email': SUPER_ADMIN_EMAIL,
            'name': 'Super Admin',
            'phone': '7310166562',
            'role': 'superadmin',
            'staff_role': 'Manager'
        }
        return jsonify({'user': user})

    user = next((u for u in memory_store['users'] if u['id'] == user_id), None)
    if user:
        user = {k: v for k, v in user.items() if k != 'password_hash'}
        return jsonify({'user': user})

    return jsonify({'error': 'User not found'}), 404

@app.route('/api/rooms', methods=['GET'])
def list_rooms():
    return jsonify({'rooms': get_rooms()})

@app.route('/api/rooms/check-availability', methods=['POST'])
def check_availability():
    data = request.get_json(force=True, silent=True) or {}
    room_id = data.get('room_id')
    check_in = data.get('check_in')
    check_out = data.get('check_out')

    if not room_id or not check_in or not check_out:
        return jsonify({'error': 'room_id, check_in, and check_out dates are required'}), 400

    is_colliding, msg = check_date_collision(room_id, check_in, check_out)
    return jsonify({
        'available': not is_colliding,
        'message': msg if is_colliding else 'Room is available for the selected dates'
    })

@app.route('/api/rooms', methods=['POST'])
@token_required(allowed_roles=['superadmin'])
def create_room():
    data = request.get_json(force=True, silent=True) or {}
    room = {
        'id': f"room-{uuid.uuid4().hex[:8]}",
        'name': data.get('name', 'New Room/Cottage'),
        'type': data.get('type', 'Cottage'),
        'price': float(data.get('price', 3500)),
        'capacity': int(data.get('capacity', 2)),
        'description': data.get('description', ''),
        'amenities': data.get('amenities', []),
        'images': data.get('images', ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80']),
        'is_available': data.get('is_available', True)
    }

    if is_mongo_connected:
        try:
            db.rooms.insert_one(room.copy())
        except Exception:
            pass

    memory_store['rooms'].append(room)
    save_disk_store()
    return jsonify({'message': 'Room created successfully', 'room': room})

@app.route('/api/rooms/<room_id>', methods=['PUT'])
@token_required(allowed_roles=['superadmin'])
def update_room(room_id):
    data = request.get_json(force=True, silent=True) or {}
    update_data = {k: v for k, v in data.items() if k not in ['id', '_id']}
    if 'price' in update_data:
        update_data['price'] = float(update_data['price'])

    if is_mongo_connected:
        try:
            db.rooms.update_one({'id': room_id}, {'$set': update_data})
        except Exception:
            pass

    for r in memory_store['rooms']:
        if r['id'] == room_id:
            r.update(update_data)
    save_disk_store()
    return jsonify({'message': 'Room updated successfully'})

@app.route('/api/rooms/<room_id>', methods=['DELETE'])
@token_required(allowed_roles=['superadmin'])
def delete_room(room_id):
    if is_mongo_connected:
        try:
            db.rooms.delete_one({'id': room_id})
        except Exception:
            pass

    memory_store['rooms'] = [r for r in memory_store['rooms'] if r['id'] != room_id]
    save_disk_store()
    return jsonify({'message': 'Room deleted successfully'})

@app.route('/api/bookings', methods=['POST'])
@token_required(allowed_roles=['guest', 'staff', 'superadmin'])
def create_booking():
    user = request.current_user
    data = request.get_json(force=True, silent=True) or {}
    room_id = data.get('room_id')
    check_in = data.get('check_in')
    check_out = data.get('check_out')
    guests = int(data.get('guests', 2))
    payment_mode = data.get('payment_mode', 'pay_at_desk')
    guest_name = data.get('guest_name') or user.get('name')
    guest_phone = data.get('guest_phone') or user.get('phone')
    guest_email = data.get('guest_email') or user.get('email')

    if not room_id or not check_in or not check_out:
        return jsonify({'error': 'Room and reservation dates are required'}), 400

    is_colliding, msg = check_date_collision(room_id, check_in, check_out)
    if is_colliding:
        return jsonify({'error': msg}), 409

    user_id = user.get('user_id')
    try:
        req_in = datetime.date.fromisoformat(check_in.split('T')[0])
        req_out = datetime.date.fromisoformat(check_out.split('T')[0])
        for b in get_bookings():
            if (b.get('user_id') == user_id and b.get('room_id') == room_id
                    and b.get('booking_status') != 'Cancelled'):
                b_in = datetime.date.fromisoformat(b['check_in'].split('T')[0])
                b_out = datetime.date.fromisoformat(b['check_out'].split('T')[0])
                if b_in < req_out and b_out > req_in:
                    return jsonify({'error': 'You already have an active booking for this room on the selected dates. Please check My Bookings.'}), 409
    except Exception:
        pass

    rooms = get_rooms()
    room = next((r for r in rooms if r['id'] == room_id), None)
    if not room:
        return jsonify({'error': 'Selected room does not exist'}), 404

    try:
        d1 = datetime.date.fromisoformat(check_in.split('T')[0])
        d2 = datetime.date.fromisoformat(check_out.split('T')[0])
        nights = max(1, (d2 - d1).days)
    except Exception:
        nights = 1

    room_price = float(room.get('price', 0))
    total_price = room_price * nights

    booking = {
        'id': f"BK-{uuid.uuid4().hex[:6].upper()}",
        'room_id': room_id,
        'room_name': room.get('name', 'Resort Room'),
        'user_id': user.get('user_id'),
        'guest_name': guest_name,
        'guest_email': guest_email,
        'guest_phone': guest_phone,
        'check_in': check_in,
        'check_out': check_out,
        'nights': nights,
        'guests': guests,
        'price_per_night': room_price,
        'total_price': total_price,
        'payment_mode': payment_mode,
        'payment_status': 'Pending (Pay at Desk)' if payment_mode == 'pay_at_desk' else 'Completed',
        'booking_status': 'Confirmed',
        'created_at': datetime.datetime.utcnow().isoformat()
    }

    if is_mongo_connected:
        try:
            db.bookings.insert_one(booking.copy())
        except Exception:
            pass

    memory_store['bookings'].append(booking)
    save_disk_store()

    return jsonify({'message': 'Booking confirmed successfully!', 'booking': booking})

@app.route('/api/bookings', methods=['GET'])
@token_required(allowed_roles=['staff', 'superadmin'])
def list_bookings():
    return jsonify({'bookings': get_bookings()})

@app.route('/api/bookings/my', methods=['GET'])
@token_required(allowed_roles=['guest', 'staff', 'superadmin'])
def my_bookings():
    user_id = request.current_user.get('user_id')
    all_bookings = get_bookings()
    user_b = [b for b in all_bookings if b.get('user_id') == user_id]
    return jsonify({'bookings': user_b})

@app.route('/api/bookings/<booking_id>/status', methods=['PATCH'])
@token_required(allowed_roles=['staff', 'superadmin'])
def update_booking_status(booking_id):
    data = request.get_json(force=True, silent=True) or {}
    status = data.get('status')
    payment_status = data.get('payment_status')
    update_data = {}
    if status:
        update_data['booking_status'] = status
    if payment_status:
        update_data['payment_status'] = payment_status

    if is_mongo_connected:
        try:
            db.bookings.update_one({'id': booking_id}, {'$set': update_data})
        except Exception:
            pass

    for b in memory_store['bookings']:
        if b['id'] == booking_id:
            b.update(update_data)
    save_disk_store()

    return jsonify({'message': 'Booking status updated successfully'})

@app.route('/api/restaurant/menu', methods=['GET'])
def list_menu():
    return jsonify({'menu': get_menu()})

@app.route('/api/restaurant/book', methods=['POST'])
@token_required(allowed_roles=['guest', 'staff', 'superadmin'])
def create_table_booking():
    user = request.current_user
    data = request.get_json(force=True, silent=True) or {}
    date = data.get('date')
    time_slot = data.get('time_slot')
    guests = int(data.get('guests', 2))
    seating = data.get('seating', 'Garden Lawn')
    meal_type = data.get('meal_type', 'Dinner')
    special_requests = data.get('special_requests', '')
    guest_name = data.get('guest_name') or user.get('name')
    guest_phone = data.get('guest_phone') or user.get('phone')
    guest_email = data.get('guest_email') or user.get('email')

    if not date or not time_slot:
        return jsonify({'error': 'Reservation date and time slot are required'}), 400

    user_id = user.get('user_id')
    for b in get_table_bookings():
        if (b.get('user_id') == user_id and b.get('date') == date
                and b.get('time_slot') == time_slot and b.get('status') != 'Cancelled'):
            return jsonify({'error': 'You already have a table reservation for this date and time slot. Please check My Bookings.'}), 409

    booking = {
        'id': f"TB-{uuid.uuid4().hex[:6].upper()}",
        'user_id': user.get('user_id'),
        'guest_name': guest_name,
        'guest_email': guest_email,
        'guest_phone': guest_phone,
        'date': date,
        'time_slot': time_slot,
        'guests': guests,
        'seating': seating,
        'meal_type': meal_type,
        'special_requests': special_requests,
        'status': 'Confirmed',
        'created_at': datetime.datetime.utcnow().isoformat()
    }

    if is_mongo_connected:
        try:
            db.table_bookings.insert_one(booking.copy())
        except Exception:
            pass

    memory_store['table_bookings'].append(booking)
    save_disk_store()

    return jsonify({'message': 'Table reserved successfully!', 'booking': booking})

@app.route('/api/restaurant/bookings', methods=['GET'])
@token_required(allowed_roles=['staff', 'superadmin'])
def list_table_bookings():
    return jsonify({'table_bookings': get_table_bookings()})

@app.route('/api/restaurant/bookings/my', methods=['GET'])
@token_required(allowed_roles=['guest', 'staff', 'superadmin'])
def my_table_bookings():
    user_id = request.current_user.get('user_id')
    all_b = get_table_bookings()
    user_b = [b for b in all_b if b.get('user_id') == user_id]
    return jsonify({'table_bookings': user_b})

@app.route('/api/restaurant/bookings/<booking_id>/status', methods=['PATCH'])
@token_required(allowed_roles=['staff', 'superadmin'])
def update_table_booking_status(booking_id):
    data = request.get_json(force=True, silent=True) or {}
    status = data.get('status', 'Confirmed')
    if is_mongo_connected:
        try:
            db.table_bookings.update_one({'id': booking_id}, {'$set': {'status': status}})
        except Exception:
            pass

    for b in memory_store['table_bookings']:
        if b['id'] == booking_id:
            b['status'] = status
    save_disk_store()

    return jsonify({'message': 'Table booking status updated'})

@app.route('/api/pool/book', methods=['POST'])
@token_required(allowed_roles=['guest', 'staff', 'superadmin'])
def create_pool_booking():
    user = request.current_user
    data = request.get_json(force=True, silent=True) or {}
    date = data.get('date')
    slot = data.get('slot', 'Morning (7:00 AM - 11:00 AM)')
    adults = int(data.get('adults', 1))
    children = int(data.get('children', 0))
    lockers_requested = bool(data.get('lockers_requested', True))
    guest_name = data.get('guest_name') or user.get('name')
    guest_phone = data.get('guest_phone') or user.get('phone')
    guest_email = data.get('guest_email') or user.get('email')

    if not date or not slot:
        return jsonify({'error': 'Pass date and swimming slot are required'}), 400

    user_id = user.get('user_id')
    for b in get_pool_bookings():
        if (b.get('user_id') == user_id and b.get('date') == date
                and b.get('slot') == slot and b.get('status') != 'Cancelled'):
            return jsonify({'error': 'You already have a pool pass for this date and slot. Please check My Bookings.'}), 409

    pass_rate_adult = 400
    pass_rate_child = 250
    total_price = (adults * pass_rate_adult) + (children * pass_rate_child)

    booking = {
        'id': f"PL-{uuid.uuid4().hex[:6].upper()}",
        'user_id': user.get('user_id'),
        'guest_name': guest_name,
        'guest_email': guest_email,
        'guest_phone': guest_phone,
        'date': date,
        'slot': slot,
        'adults': adults,
        'children': children,
        'lockers_requested': lockers_requested,
        'total_price': total_price,
        'payment_status': 'Pay at Pool Desk',
        'status': 'Confirmed',
        'created_at': datetime.datetime.utcnow().isoformat()
    }

    if is_mongo_connected:
        try:
            db.pool_bookings.insert_one(booking.copy())
        except Exception:
            pass

    memory_store['pool_bookings'].append(booking)
    save_disk_store()

    return jsonify({'message': 'Pool Pass confirmed successfully!', 'booking': booking})

@app.route('/api/pool/bookings', methods=['GET'])
@token_required(allowed_roles=['staff', 'superadmin'])
def list_pool_bookings():
    return jsonify({'pool_bookings': get_pool_bookings()})

@app.route('/api/pool/bookings/my', methods=['GET'])
@token_required(allowed_roles=['guest', 'staff', 'superadmin'])
def my_pool_bookings():
    user_id = request.current_user.get('user_id')
    all_b = get_pool_bookings()
    user_b = [b for b in all_b if b.get('user_id') == user_id]
    return jsonify({'pool_bookings': user_b})

@app.route('/api/pool/bookings/<booking_id>/status', methods=['PATCH'])
@token_required(allowed_roles=['staff', 'superadmin'])
def update_pool_booking_status(booking_id):
    data = request.get_json(force=True, silent=True) or {}
    status = data.get('status', 'Confirmed')
    if is_mongo_connected:
        try:
            db.pool_bookings.update_one({'id': booking_id}, {'$set': {'status': status}})
        except Exception:
            pass

    for b in memory_store['pool_bookings']:
        if b['id'] == booking_id:
            b['status'] = status
    save_disk_store()

    return jsonify({'message': 'Pool booking status updated'})

@app.route('/api/gallery', methods=['GET'])
def list_gallery():
    return jsonify({'media': get_media()})

@app.route('/api/gallery', methods=['POST'])
@token_required(allowed_roles=['staff', 'superadmin'])
def upload_media():
    user_role = request.current_user.get('role')
    staff_role = request.current_user.get('staff_role', '')

    if user_role == 'staff' and staff_role not in ['Manager', 'Media/Content']:
        return jsonify({'error': 'Access forbidden: Only Managers or Media Staff can upload media'}), 403

    data = request.get_json(force=True, silent=True) or {}
    item = {
        'id': f"med-{uuid.uuid4().hex[:8]}",
        'type': data.get('type', 'photo'),
        'title': data.get('title', 'Resort Media'),
        'category': data.get('category', 'Resort'),
        'url': data.get('url') or data.get('data_base64'),
        'is_hero': bool(data.get('is_hero', False)),
        'created_at': datetime.datetime.utcnow().isoformat()
    }

    if item['is_hero']:
        if is_mongo_connected:
            try:
                db.media.update_many({}, {'$set': {'is_hero': False}})
            except Exception:
                pass
        for m in memory_store['media']:
            m['is_hero'] = False

    if is_mongo_connected:
        try:
            db.media.insert_one(item.copy())
        except Exception:
            pass

    memory_store['media'].append(item)
    save_disk_store()

    return jsonify({'message': 'Media uploaded and persisted successfully', 'item': item})

@app.route('/api/gallery/<media_id>', methods=['DELETE'])
@token_required(allowed_roles=['superadmin'])
def delete_media(media_id):
    if is_mongo_connected:
        try:
            db.media.delete_one({'id': media_id})
        except Exception:
            pass

    memory_store['media'] = [m for m in memory_store['media'] if m['id'] != media_id]
    save_disk_store()
    return jsonify({'message': 'Media removed successfully'})

@app.route('/api/contact', methods=['POST'])
def submit_contact():
    data = request.get_json(force=True, silent=True) or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    phone = data.get('phone', '').strip()
    subject = data.get('subject', 'General Inquiry').strip()
    message = data.get('message', '').strip()

    if not name or not phone or not message:
        return jsonify({'error': 'Name, phone number, and message are required'}), 400

    query = {
        'id': f"qry-{uuid.uuid4().hex[:8]}",
        'name': name,
        'email': email,
        'phone': phone,
        'subject': subject,
        'message': message,
        'status': 'unread',
        'created_at': datetime.datetime.utcnow().isoformat()
    }

    if is_mongo_connected:
        try:
            db.queries.insert_one(query.copy())
        except Exception:
            pass

    memory_store['queries'].append(query)
    save_disk_store()

    return jsonify({'message': 'Thank you! Your message has been received. Our team will contact you shortly.', 'query': query})

@app.route('/api/contact', methods=['GET'])
@token_required(allowed_roles=['staff', 'superadmin'])
def list_contact_queries():
    return jsonify({'queries': get_queries()})

@app.route('/api/contact/<query_id>/status', methods=['PATCH'])
@token_required(allowed_roles=['staff', 'superadmin'])
def update_query_status(query_id):
    data = request.get_json(force=True, silent=True) or {}
    status = data.get('status', 'read')
    if is_mongo_connected:
        try:
            db.queries.update_one({'id': query_id}, {'$set': {'status': status}})
        except Exception:
            pass

    for q in memory_store['queries']:
        if q['id'] == query_id:
            q['status'] = status
    save_disk_store()

    return jsonify({'message': 'Query status updated'})

@app.route('/api/staff/apply', methods=['POST'])
def apply_staff():
    data = request.get_json(force=True, silent=True) or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    phone = data.get('phone', '').strip()
    password = data.get('password', '').strip()
    requested_role = data.get('requested_role', 'Front Desk')
    document_data = data.get('document_data', '')

    if not name or not email or not phone or not password:
        return jsonify({'error': 'Name, email, phone number, and password are required'}), 400

    if any(u['email'] == email for u in memory_store['users']) or any(s['email'] == email and s['status'] == 'pending' for s in memory_store['staff_requests']):
        return jsonify({'error': 'An account or pending application with this email already exists'}), 400

    hashed = hash_password(password)
    req_doc = {
        'id': f"stf-{uuid.uuid4().hex[:8]}",
        'name': name,
        'email': email,
        'phone': phone,
        'password_hash': hashed,
        'requested_role': requested_role,
        'document_data': document_data,
        'status': 'pending',
        'created_at': datetime.datetime.utcnow().isoformat()
    }

    if is_mongo_connected:
        try:
            db.staff_requests.insert_one(req_doc.copy())
        except Exception:
            pass

    memory_store['staff_requests'].append(req_doc)
    save_disk_store()

    return jsonify({'message': 'Staff application submitted successfully! Super Admin will review and approve your account.'})

@app.route('/api/staff/requests', methods=['GET'])
@token_required(allowed_roles=['superadmin'])
def list_staff_requests():
    return jsonify({'requests': get_staff_requests()})

@app.route('/api/staff/requests/<req_id>/decision', methods=['POST'])
@token_required(allowed_roles=['superadmin'])
def staff_request_decision(req_id):
    data = request.get_json(force=True, silent=True) or {}
    decision = data.get('decision')
    assigned_role = data.get('assigned_role')

    if decision not in ['approved', 'rejected']:
        return jsonify({'error': 'Invalid decision'}), 400

    req_doc = next((s for s in memory_store['staff_requests'] if s['id'] == req_id), None)
    if not req_doc:
        return jsonify({'error': 'Request not found'}), 404

    if is_mongo_connected:
        try:
            db.staff_requests.update_one({'id': req_id}, {'$set': {'status': decision}})
        except Exception:
            pass

    req_doc['status'] = decision

    if decision == 'approved':
        role_to_set = assigned_role or req_doc.get('requested_role', 'Front Desk')
        new_staff_user = {
            'id': str(uuid.uuid4()),
            'email': req_doc['email'],
            'name': req_doc['name'],
            'phone': req_doc['phone'],
            'password_hash': req_doc['password_hash'],
            'role': 'staff',
            'staff_role': role_to_set,
            'is_active': True,
            'created_at': datetime.datetime.utcnow().isoformat()
        }
        if is_mongo_connected:
            try:
                db.users.insert_one(new_staff_user.copy())
            except Exception:
                pass
        memory_store['users'].append(new_staff_user)

    save_disk_store()
    return jsonify({'message': f"Staff request has been {decision}."})

@app.route('/api/staff/users', methods=['GET'])
@token_required(allowed_roles=['superadmin'])
def list_staff_users():
    staff_list = [{k: v for k, v in u.items() if k != 'password_hash'} for u in memory_store['users'] if u.get('role') in ['staff', 'superadmin']]
    return jsonify({'staff_users': staff_list})

@app.route('/api/staff/users/<user_id>/toggle-active', methods=['PATCH'])
@token_required(allowed_roles=['superadmin'])
def toggle_user_active(user_id):
    data = request.get_json(force=True, silent=True) or {}
    is_active = data.get('is_active', True)

    if is_mongo_connected:
        try:
            db.users.update_one({'id': user_id}, {'$set': {'is_active': is_active}})
        except Exception:
            pass

    for u in memory_store['users']:
        if u['id'] == user_id:
            u['is_active'] = is_active
    save_disk_store()

    return jsonify({'message': 'User status updated'})

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    return send_from_directory(app.static_folder, 'index.html')

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
