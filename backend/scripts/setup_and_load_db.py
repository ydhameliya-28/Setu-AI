import os
import json
import psycopg2
from psycopg2.extras import Json
import sqlite3

# Define Schema creation queries (Generic enough for both Postgres and SQLite)
CREATE_TABLES_SQL = """
CREATE TABLE IF NOT EXISTS schemes (
    id SERIAL PRIMARY KEY,
    scheme_name VARCHAR(255) NOT NULL,
    department VARCHAR(255),
    description TEXT,
    benefit TEXT,
    raw_eligibility_text TEXT,
    application_link VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS eligibility_rules (
    id SERIAL PRIMARY KEY,
    scheme_id INTEGER REFERENCES schemes(id),
    age_min INTEGER,
    age_max INTEGER,
    land_size_max FLOAT,
    income_max FLOAT,
    state VARCHAR(100),
    category VARCHAR(100),
    occupation VARCHAR(100),
    gender VARCHAR(50),
    other_conditions TEXT
);

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(150),
    email VARCHAR(150),
    password_hash VARCHAR(255),
    state VARCHAR(100) DEFAULT 'Gujarat',
    district VARCHAR(100) DEFAULT 'Rajkot',
    role VARCHAR(50) DEFAULT 'farmer',
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    age INTEGER,
    land_size FLOAT,
    income FLOAT,
    state VARCHAR(100),
    category VARCHAR(100),
    occupation VARCHAR(100),
    gender VARCHAR(50)
);
"""

# SQLite equivalent queries (since SERIAL isn't supported in SQLite)
CREATE_TABLES_SQLITE = """
CREATE TABLE IF NOT EXISTS schemes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scheme_name VARCHAR(255) NOT NULL,
    department VARCHAR(255),
    description TEXT,
    benefit TEXT,
    raw_eligibility_text TEXT,
    application_link VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS eligibility_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scheme_id INTEGER REFERENCES schemes(id),
    age_min INTEGER,
    age_max INTEGER,
    land_size_max FLOAT,
    income_max FLOAT,
    state VARCHAR(100),
    category VARCHAR(100),
    occupation VARCHAR(100),
    gender VARCHAR(50),
    other_conditions TEXT
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(150),
    email VARCHAR(150),
    password_hash VARCHAR(255),
    state VARCHAR(100) DEFAULT 'Gujarat',
    district VARCHAR(100) DEFAULT 'Rajkot',
    role VARCHAR(50) DEFAULT 'farmer',
    is_active INTEGER DEFAULT 1,
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    age INTEGER,
    land_size FLOAT,
    income FLOAT,
    state VARCHAR(100),
    category VARCHAR(100),
    occupation VARCHAR(100),
    gender VARCHAR(50)
);
"""

from dotenv import load_dotenv
load_dotenv()

def get_postgres_connection():
    # Direct DATABASE_URL (Supabase / Neon / Render / Railway)
    db_url = os.environ.get("DATABASE_URL")
    if db_url:
        if db_url.startswith("postgres://") or db_url.startswith("postgresql://") or db_url.startswith("postgresql+"):
            return psycopg2.connect(db_url)
        # If it's a SQLite URL, do not pass to psycopg2
        raise psycopg2.OperationalError(f"DATABASE_URL is not PostgreSQL: {db_url}")

    # Fallback to individual connection parameters
    DB_HOST = os.environ.get("DB_HOST", "localhost")
    DB_PORT = os.environ.get("DB_PORT", "5432")
    DB_NAME = os.environ.get("DB_NAME", "postgres")
    DB_USER = os.environ.get("DB_USER", "postgres")
    DB_PASS = os.environ.get("DB_PASS", "postgres")
    
    return psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        dbname=DB_NAME,
        user=DB_USER,
        password=DB_PASS
    )

def load_data(cursor, is_sqlite=False):
    structured_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'data', 'structured'))
    if not os.path.exists(structured_dir):
        structured_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), 'data', 'structured'))

    scheme_files = sorted(
        [f for f in os.listdir(structured_dir) if f.startswith("scheme_") and f.endswith(".json")],
        key=lambda x: int(''.join(filter(str.isdigit, x)) or '0')
    )
    print(f"Loading {len(scheme_files)} schemes from {structured_dir}...")
        
    for filename in scheme_files:
        filepath = os.path.join(structured_dir, filename)
        with open(filepath, 'r', encoding='utf-8') as f:
            scheme = json.load(f)
        
        if is_sqlite:
            cursor.execute("""
                INSERT INTO schemes (scheme_name, department, description, benefit, raw_eligibility_text, application_link)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                scheme.get('scheme_name', 'Agricultural Scheme'), 
                scheme.get('department', 'Agriculture Department'), 
                scheme.get('description', ''), 
                scheme.get('benefit', ''), 
                scheme.get('raw_eligibility_text', ''), 
                scheme.get('application_link', '')
            ))
            scheme_id = cursor.lastrowid
            placeholder = "?"
        else:
            cursor.execute("""
                INSERT INTO schemes (scheme_name, department, description, benefit, raw_eligibility_text, application_link)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING id;
            """, (
                scheme.get('scheme_name', 'Agricultural Scheme'), 
                scheme.get('department', 'Agriculture Department'), 
                scheme.get('description', ''), 
                scheme.get('benefit', ''), 
                scheme.get('raw_eligibility_text', ''), 
                scheme.get('application_link', '')
            ))
            scheme_id = cursor.fetchone()[0]
            placeholder = "%s"
            
        rules = scheme.get('eligibility_rules', {})
        
        # Insert into eligibility_rules
        cursor.execute(f"""
            INSERT INTO eligibility_rules (scheme_id, age_min, age_max, land_size_max, income_max, state, category, occupation, gender, other_conditions)
            VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})
        """, (
            scheme_id, 
            rules.get('age_min'), 
            rules.get('age_max'), 
            rules.get('land_size_max'), 
            rules.get('income_max'), 
            rules.get('state', 'All India'), 
            rules.get('category', 'Any'), 
            rules.get('occupation', 'Farmer'), 
            rules.get('gender', 'Any'), 
            rules.get('other_conditions', '')
        ))

def setup_and_load():
    # Attempt PostgreSQL first
    try:
        conn = get_postgres_connection()
        cursor = conn.cursor()
        print("Connected to PostgreSQL successfully.")
        
        cursor.execute(CREATE_TABLES_SQL)
        cursor.execute("TRUNCATE TABLE eligibility_rules, schemes CASCADE;") # Reset tables
        
        load_data(cursor, is_sqlite=False)
        conn.commit()
        cursor.close()
        conn.close()
        print("Data loaded into PostgreSQL successfully.")
        
    except (psycopg2.OperationalError, psycopg2.Error, Exception) as e:
        print(f"PostgreSQL connection failed ({e}). Falling back to SQLite for local development...")
        
        # Fallback to SQLite
        sqlite_db_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'local_database.db'))
        conn = sqlite3.connect(sqlite_db_path)
        cursor = conn.cursor()
        
        # Execute script handles multiple statements
        cursor.executescript(CREATE_TABLES_SQLITE)
        
        cursor.execute("DELETE FROM eligibility_rules;")
        cursor.execute("DELETE FROM schemes;")
        
        load_data(cursor, is_sqlite=True)
        conn.commit()
        conn.close()
        print(f"Data loaded into SQLite database successfully at {sqlite_db_path}")

if __name__ == "__main__":
    setup_and_load()
