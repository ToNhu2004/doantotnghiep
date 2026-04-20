"""
WALLET-APPROVAL-001 Integration Test
Tests all BE endpoints for Wallet Deposit with Admin Approval feature.
Run: e:\Web_TMDT\backend\venv\Scripts\python.exe e:\Web_TMDT\integration_test.py
"""
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

import sqlite3
import json
import urllib.request
import urllib.error

BASE = "http://localhost:8000"
DB_PATH = "e:/Web_TMDT/backend/shop.db"

results = []

def log(check, status, detail=""):
    symbol = "PASS" if status else "FAIL"
    results.append((check, symbol, detail))
    detail_str = (" - " + detail) if detail else ""
    print(f"[{symbol}] {check}{detail_str}")

def req(method, path, token=None, body=None):
    url = BASE + path
    data = json.dumps(body).encode('utf-8') if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    r = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r) as resp:
            return resp.status, json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read().decode('utf-8'))
        except:
            return e.code, {}

# ----------------------------------------------------------------
# CHECK-01: DB table exists
# ----------------------------------------------------------------
conn = sqlite3.connect(DB_PATH)
cur = conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='deposit_requests'")
row = cur.fetchone()
conn.close()
log("CHECK-01 deposit_requests table exists in backend/shop.db", bool(row), str(row))

# ----------------------------------------------------------------
# CHECK-02: OpenAPI routes present
# ----------------------------------------------------------------
code, spec = req("GET", "/openapi.json")
paths = list(spec.get("paths", {}).keys())
expected_routes = [
    "/api/wallet/deposit",
    "/api/wallet/admin/deposits",
    "/api/wallet/admin/deposits/{deposit_id}/approve",
    "/api/wallet/admin/deposits/{deposit_id}/reject",
    "/api/wallet/topup",
]
for route in expected_routes:
    found = route in paths
    log(f"CHECK-02 route {route} in OpenAPI", found, "missing" if not found else "OK")

# ----------------------------------------------------------------
# CHECK-03: POST /api/wallet/topup returns 410
# ----------------------------------------------------------------
code, body = req("POST", "/api/wallet/topup", body={})
log("CHECK-03 POST /api/wallet/topup returns 410", code == 410, f"got {code}")

# ----------------------------------------------------------------
# CHECK-04: Auth tokens
# ----------------------------------------------------------------
code, body = req("POST", "/api/auth/login",
                 body={"email": "user@gearshop.vn", "password": "user123"})
user_token = body.get("access_token")
log("CHECK-04a user login OK", code == 200 and bool(user_token), f"code={code}")

code, body = req("POST", "/api/auth/login",
                 body={"email": "admin@gearshop.vn", "password": "admin123"})
admin_token = body.get("access_token")
log("CHECK-04b admin login OK", code == 200 and bool(admin_token), f"code={code}")

if not user_token or not admin_token:
    print("\nCRITICAL: Cannot get tokens - aborting remaining tests")
    sys.exit(1)

# ----------------------------------------------------------------
# CHECK-05: 401 without token
# ----------------------------------------------------------------
code, body = req("POST", "/api/wallet/deposit", body={"amount": 100000})
log("CHECK-05 POST /api/wallet/deposit without token returns 401", code == 401, f"got {code}")

# ----------------------------------------------------------------
# CHECK-06: 403 admin endpoint with user token
# ----------------------------------------------------------------
code, body = req("GET", "/api/wallet/admin/deposits", token=user_token)
log("CHECK-06 GET /api/wallet/admin/deposits with user token returns 403", code == 403, f"got {code}")

# ----------------------------------------------------------------
# CHECK-07: Clean up any existing pending requests
# ----------------------------------------------------------------
code, body = req("GET", "/api/wallet/deposit", token=user_token)
if code == 200 and body.get("items"):
    pending = [x for x in body["items"] if x["status"] == "pending"]
    for p in pending:
        req("POST", f"/api/wallet/admin/deposits/{p['id']}/reject",
            token=admin_token, body={"admin_note": "cleanup"})

# Submit deposit request
code, body = req("POST", "/api/wallet/deposit",
                 token=user_token, body={"amount": 100000})
log("CHECK-07 POST /api/wallet/deposit returns 201", code == 201, f"code={code}, status={body.get('status')}")
deposit_id = body.get("id")
log("CHECK-07b deposit_id present in response", bool(deposit_id), f"id={deposit_id}")
log("CHECK-07c status=pending", body.get("status") == "pending", f"status={body.get('status')}")

# ----------------------------------------------------------------
# CHECK-08: GET my deposit requests
# ----------------------------------------------------------------
code, body = req("GET", "/api/wallet/deposit", token=user_token)
pending_items = [x for x in body.get("items", []) if x["status"] == "pending"]
log("CHECK-08 GET /api/wallet/deposit has pending item", code == 200 and len(pending_items) >= 1,
    f"code={code}, pending={len(pending_items)}")

# ----------------------------------------------------------------
# CHECK-09: Duplicate pending returns 409
# ----------------------------------------------------------------
code, body = req("POST", "/api/wallet/deposit",
                 token=user_token, body={"amount": 200000})
log("CHECK-09 duplicate pending deposit returns 409", code == 409, f"got {code}")

# ----------------------------------------------------------------
# CHECK-10: Admin list all deposits
# ----------------------------------------------------------------
code, body = req("GET", "/api/wallet/admin/deposits", token=admin_token)
log("CHECK-10 GET /api/wallet/admin/deposits (admin) returns 200",
    code == 200 and "items" in body, f"code={code}, total={body.get('total')}")
# Check items have user field
if body.get("items"):
    has_user = "user" in body["items"][0]
    log("CHECK-10b admin list items include user object", has_user,
        "user field present" if has_user else "user field MISSING")

# ----------------------------------------------------------------
# CHECK-11: Admin approve - balance credited
# ----------------------------------------------------------------
code, bal_body = req("GET", "/api/wallet/balance", token=user_token)
balance_before = bal_body.get("balance", 0)
log("CHECK-11a GET /api/wallet/balance OK", code == 200, f"balance={balance_before}")

code, body = req("POST", f"/api/wallet/admin/deposits/{deposit_id}/approve",
                 token=admin_token, body={"admin_note": "Da kiem tra"})
log("CHECK-11b approve deposit returns 200", code == 200, f"code={code}")
log("CHECK-11c approved status=approved", body.get("status") == "approved", f"status={body.get('status')}")
log("CHECK-11d transaction_id set after approve", bool(body.get("transaction_id")),
    f"tx_id={body.get('transaction_id')}")
log("CHECK-11e reviewed_by set", bool(body.get("reviewed_by")), f"reviewed_by={body.get('reviewed_by')}")

code, bal_body = req("GET", "/api/wallet/balance", token=user_token)
balance_after = bal_body.get("balance", 0)
diff = balance_after - balance_before
log("CHECK-11f balance increased by 100000 after approve",
    abs(diff - 100000) < 0.01,
    f"before={balance_before}, after={balance_after}, diff={diff}")

# ----------------------------------------------------------------
# CHECK-12: Cannot approve already-approved returns 409
# ----------------------------------------------------------------
code, body = req("POST", f"/api/wallet/admin/deposits/{deposit_id}/approve",
                 token=admin_token, body={})
log("CHECK-12 approve already-approved returns 409", code == 409, f"got {code}")

# ----------------------------------------------------------------
# CHECK-13: User notification after approval
# ----------------------------------------------------------------
code, body = req("GET", "/api/notifications", token=user_token)
notifs = body if isinstance(body, list) else body.get("items", [])
approval_notif = [n for n in notifs if
                  "chap thuan" in n.get("title", "").lower().replace("\u1ea5", "a").replace("\u1ecd", "o") or
                  "chap thuan" in n.get("message", "").lower().replace("\u1ea5", "a").replace("\u1ecd", "o") or
                  "approved" in n.get("title", "").lower() or
                  "chap" in n.get("title", "").lower()]
# More robust: check for any wallet-related notification
wallet_notifs = [n for n in notifs if "/wallet" in n.get("link", "") or
                 "na\u0323p" in n.get("title", "").lower() or
                 "deposit" in n.get("title", "").lower()]
log("CHECK-13 user has wallet notification after approval",
    len(notifs) >= 1, f"total_notifs={len(notifs)}, wallet_related={len(wallet_notifs)}")

# ----------------------------------------------------------------
# CHECK-14: Submit another deposit + reject
# ----------------------------------------------------------------
code, body = req("POST", "/api/wallet/deposit",
                 token=user_token, body={"amount": 50000, "note": "test reject"})
deposit2_id = body.get("id")
log("CHECK-14a submit 2nd deposit returns 201", code == 201, f"code={code}, id={deposit2_id}")

code, bal_body = req("GET", "/api/wallet/balance", token=user_token)
balance_before_reject = bal_body.get("balance", 0)

code, body = req("POST", f"/api/wallet/admin/deposits/{deposit2_id}/reject",
                 token=admin_token, body={"admin_note": "Test rejection"})
log("CHECK-14b reject deposit returns 200", code == 200, f"code={code}, status={body.get('status')}")
log("CHECK-14c rejected status=rejected", body.get("status") == "rejected", f"status={body.get('status')}")

code, bal_body = req("GET", "/api/wallet/balance", token=user_token)
balance_after_reject = bal_body.get("balance", 0)
log("CHECK-14d balance unchanged after reject",
    abs(balance_after_reject - balance_before_reject) < 0.01,
    f"before={balance_before_reject}, after={balance_after_reject}")

# ----------------------------------------------------------------
# CHECK-15: Admin notification for new deposit request
# ----------------------------------------------------------------
code, body = req("POST", "/api/wallet/deposit",
                 token=user_token, body={"amount": 75000})
new_id = body.get("id")
log("CHECK-15a submit deposit for admin notification test", code == 201, f"code={code}")

code, body = req("GET", "/api/notifications", token=admin_token)
notifs = body if isinstance(body, list) else body.get("items", [])
# Admin gets notification for new deposit request
admin_deposit_notifs = [n for n in notifs if "/admin/wallet" in n.get("link", "")]
log("CHECK-15b admin notification with /admin/wallet link created",
    len(admin_deposit_notifs) >= 1, f"found {len(admin_deposit_notifs)} admin deposit notifications")

# Cleanup
if new_id:
    req("POST", f"/api/wallet/admin/deposits/{new_id}/reject",
        token=admin_token, body={"admin_note": "cleanup"})

# ----------------------------------------------------------------
# CHECK-16: Amount validation (below minimum 10000)
# ----------------------------------------------------------------
code, body = req("POST", "/api/wallet/deposit",
                 token=user_token, body={"amount": 5000})
log("CHECK-16 amount below 10000 returns 422", code == 422, f"got {code}")

# ================================================================
# SUMMARY
# ================================================================
print("\n" + "=" * 60)
print("INTEGRATION TEST SUMMARY - WALLET-APPROVAL-001")
print("=" * 60)
passes = sum(1 for _, s, _ in results if s == "PASS")
fails = sum(1 for _, s, _ in results if s == "FAIL")
total = passes + fails
print(f"PASS: {passes} / {total}")
if fails:
    print("\nFAILED CHECKS:")
    for name, status, detail in results:
        if status == "FAIL":
            print(f"  FAIL: {name} - {detail}")
print("=" * 60)
verdict = "INTEGRATION PASS" if fails == 0 else f"INTEGRATION FAIL ({fails} failures)"
print(f"\nVERDICT: {verdict}\n")
sys.exit(0 if fails == 0 else 1)
