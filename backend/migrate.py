"""
Database migration script.
Safely adds missing columns to existing tables without losing data.
Run: python migrate.py
"""
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "shop.db")


def column_exists(conn, table, column):
    cur = conn.execute(f"PRAGMA table_info({table})")
    return any(row[1] == column for row in cur.fetchall())


def table_exists(conn, table):
    cur = conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name=?", (table,)
    )
    return cur.fetchone() is not None


def migrate():
    if not os.path.exists(DB_PATH):
        print("shop.db not found — will be created when the server starts.")
        return

    conn = sqlite3.connect(DB_PATH)
    migrations = []

    # orders table: new columns added for coupon support
    if table_exists(conn, "orders"):
        if not column_exists(conn, "orders", "discount_amount"):
            conn.execute("ALTER TABLE orders ADD COLUMN discount_amount REAL DEFAULT 0.0")
            migrations.append("orders.discount_amount")
        if not column_exists(conn, "orders", "coupon_code"):
            conn.execute("ALTER TABLE orders ADD COLUMN coupon_code TEXT")
            migrations.append("orders.coupon_code")

    conn.commit()

    if migrations:
        print(f"✅ Applied migrations: {', '.join(migrations)}")
    else:
        print("✅ Database is up to date — no migrations needed.")

    # Also create any missing tables from the ORM models
    conn.close()

    from app.database import engine
    from app import models
    models.Base.metadata.create_all(bind=engine)
    print("✅ All ORM tables verified/created.")


if __name__ == "__main__":
    migrate()
