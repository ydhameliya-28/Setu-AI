"""
backend/scripts/clean_database.py - Drops obsolete/orphan tables (e.g. search_results)
Ensures database strictly matches the 4 canonical models in backend/models/db_models.py.
"""

import sys
import logging
from sqlalchemy import text
from backend.database import get_engine, Base
from backend.models.db_models import Scheme, EligibilityRule, User, UserProfile, SchemeApplication

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("setu_ai.cleanup")

def clean_database():
    engine = get_engine()
    logger.info(f"Connecting to database engine: {engine.url.drivername} ({engine.url.database})")

    # The canonical tables defined in SQLAlchemy
    canonical_tables = {"schemes", "eligibility_rules", "users", "user_profiles", "scheme_applications", "user_reviews"}

    with engine.begin() as conn:
        is_sqlite = "sqlite" in engine.url.drivername
        # Check existing tables in database
        if is_sqlite:
            result = conn.execute(text("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"))
            existing_tables = set(row[0] for row in result.fetchall())
        else:
            result = conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';"))
            existing_tables = set(row[0] for row in result.fetchall())

        logger.info(f"Existing tables in database ({len(existing_tables)}): {sorted(list(existing_tables))}")

        # Drop any obsolete non-canonical tables (like search_results)
        obsolete_tables = existing_tables - canonical_tables
        if obsolete_tables:
            logger.info(f"Found {len(obsolete_tables)} obsolete table(s) to remove: {obsolete_tables}")
            for tbl in obsolete_tables:
                logger.info(f"Dropping obsolete table: {tbl}...")
                drop_sql = f"DROP TABLE IF EXISTS {tbl};" if is_sqlite else f"DROP TABLE IF EXISTS {tbl} CASCADE;"
                conn.execute(text(drop_sql))
            logger.info("Obsolete tables removed successfully.")
        else:
            logger.info("No obsolete tables found. Database already matches canonical 4 tables.")

    # Re-verify table count
    with engine.connect() as conn:
        if "sqlite" in engine.url.drivername:
            result = conn.execute(text("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"))
            final_tables = [row[0] for row in result.fetchall()]
        else:
            result = conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';"))
            final_tables = [row[0] for row in result.fetchall()]

        logger.info(f"\n✅ Clean Database Table Count: {len(final_tables)}")
        for t in sorted(final_tables):
            logger.info(f"  - {t}")

if __name__ == "__main__":
    clean_database()

