# QC Audit Log — NTech

---

## WALLET-APPROVAL-001 QC Audit

**Pipeline:** WALLET-APPROVAL-001 — Wallet Deposit with Admin Approval  
**QC Date:** 2026-04-16T17:45 UTC+7  
**Auditor:** QC Agent  
**Integration Status:** ✅ PASS (19/19 checks)  
**Files Audited:**
- [`backend/app/models.py`](backend/app/models.py)
- [`backend/app/schemas.py`](backend/app/schemas.py)
- [`backend/app/routers/wallet.py`](backend/app/routers/wallet.py)
- [`frontend/src/pages/user/WalletPage.tsx`](frontend/src/pages/user/WalletPage.tsx)
- [`frontend/src/pages/admin/AdminWallet.tsx`](frontend/src/pages/admin/AdminWallet.tsx)
- [`frontend/src/lib/api.ts`](frontend/src/lib/api.ts)
- [`frontend/src/types/index.ts`](frontend/src/types/index.ts)
- [`frontend/src/App.tsx`](frontend/src/App.tsx)
- [`frontend/src/components/Layout/AdminLayout.tsx`](frontend/src/components/Layout/AdminLayout.tsx)

---

### 1. BA Spec Compliance — AC-01..AC-18

| AC | Description | Result | Evidence |
|----|-------------|--------|---------|
| AC-01 | deposit request created with status=pending, no immediate wallet credit | ✅ PASS | [`wallet.py:95-101`](backend/app/routers/wallet.py) — creates `DepositRequestStatus.pending`; no balance mutation |
| AC-02 | only 1 pending request per user enforced (409) | ✅ PASS | [`wallet.py:84-92`](backend/app/routers/wallet.py) — query for existing pending, raises 409 |
| AC-03 | admin receives notification on new request | ✅ PASS | [`wallet.py:104-118`](backend/app/routers/wallet.py) — iterates all admin users, creates `Notification` per admin |
| AC-04 | admin can list all requests with user info, filterable by status | ✅ PASS | [`wallet.py:154-184`](backend/app/routers/wallet.py) — `status` + `user_id` filters; returns `DepositRequestWithUser` |
| AC-05 | approve is atomic (balance + transaction + status all in 1 commit) | ✅ PASS | [`wallet.py:208-244`](backend/app/routers/wallet.py) — single `db.commit()` at line 244 after all mutations |
| AC-06 | user receives approval notification with new balance | ✅ PASS | [`wallet.py:231-243`](backend/app/routers/wallet.py) — Notification created with balance in message |
| AC-07 | reject does NOT change balance | ✅ PASS | [`wallet.py:264-286`](backend/app/routers/wallet.py) — no `wallet_balance` or `Transaction` mutation |
| AC-08 | user receives rejection notification with admin_note | ✅ PASS | [`wallet.py:270-282`](backend/app/routers/wallet.py) — `admin_note_text` used in message, defaults to "Không có lý do cụ thể" |
| AC-09 | cannot re-approve/re-reject (409 on already processed) | ✅ PASS | [`wallet.py:200-201`](backend/app/routers/wallet.py) and [`wallet.py:262-263`](backend/app/routers/wallet.py) |
| AC-10 | amount validation 10000 ≤ amount ≤ 100,000,000 | ✅ PASS | [`schemas.py:493-495`](backend/app/schemas.py) — `@validator('amount')` with assert |
| AC-11 | POST /api/wallet/topup gone (410) | ✅ PASS | [`wallet.py:18-23`](backend/app/routers/wallet.py) — `status_code=410`, raises `HTTPException(410)` |
| AC-12 | FE WalletPage shows pending guard warning | ✅ PASS | [`WalletPage.tsx:145-149`](frontend/src/pages/user/WalletPage.tsx) — orange banner shown when `hasPending`; submit button disabled |
| AC-13 | FE WalletPage shows deposit request list with status badges | ✅ PASS | [`WalletPage.tsx:200-253`](frontend/src/pages/user/WalletPage.tsx) — filter tabs, status badges, icons |
| AC-14 | FE AdminWallet shows table with approve/reject buttons | ✅ PASS | [`AdminWallet.tsx:132-187`](frontend/src/pages/admin/AdminWallet.tsx) — table with conditional action buttons for `pending` rows |
| AC-15 | Admin approval/rejection requires confirmation modal | ✅ PASS | [`AdminWallet.tsx:197-232`](frontend/src/pages/admin/AdminWallet.tsx) — full modal with note textarea and confirm |
| AC-16 | Rejection requires admin_note | ⚠️ MINOR | FE enforces required at [`AdminWallet.tsx:68-71`](frontend/src/pages/admin/AdminWallet.tsx); backend schema keeps it optional. Spec says "optional but recommended" — FE is stricter than spec. Non-blocking UX improvement but spec divergence. |
| AC-17 | FE depositApi covers all 5 endpoints | ✅ PASS | [`api.ts:151-163`](frontend/src/lib/api.ts) — `submit`, `list`, `adminList`, `approve`, `reject` all present |
| AC-18 | build 0 errors | ✅ PASS | Integration confirmed `npm run build` 0 errors |

**AC Summary: 17 PASS / 1 MINOR (AC-16) / 0 FAIL**

---

### 2. Security Checks

| Check | Result | Evidence |
|-------|--------|---------|
| User cannot access admin endpoints (403) | ✅ PASS | [`wallet.py:161`](backend/app/routers/wallet.py) `admin=Depends(get_current_admin)` on all admin routes; Integration confirmed 403 |
| User cannot see other users' deposit requests | ✅ PASS | [`wallet.py:133-135`](backend/app/routers/wallet.py) — `filter(user_id == current_user.id)` on `GET /deposit` |
| Unauthenticated cannot submit request (401/403) | ✅ PASS | `get_current_user` dependency on all user endpoints; Integration confirmed 403 for missing token (FastAPI HTTPBearer) |
| No sensitive data (passwords, tokens) in API responses | ✅ PASS | `DepositRequestOut` / `DepositRequestWithUser` in [`schemas.py:504-523`](backend/app/schemas.py) — no password/token fields; `UserOut` in schema excludes `hashed_password` |

---

### 3. Code Quality

| Check | Result | Notes |
|-------|--------|-------|
| No unused imports | ✅ PASS | All imports in wallet.py, WalletPage.tsx, AdminWallet.tsx are used |
| No hardcoded credentials/secrets | ✅ PASS | No secrets found in any audited file |
| Error handling present | ✅ PASS | BE: `HTTPException` on all error paths; FE: `try/catch` with `toast.error` in [`WalletPage.tsx:100-103`](frontend/src/pages/user/WalletPage.tsx) and [`AdminWallet.tsx:83-86`](frontend/src/pages/admin/AdminWallet.tsx) |
| TypeScript types correct (no unjustified `any`) | ✅ PASS | Typed `err as { response?: { data?: { detail?: string } } }` — acceptable error typing pattern |
| Vietnamese UI labels — WalletPage.tsx | ✅ PASS | [`WalletPage.tsx:17-19`](frontend/src/pages/user/WalletPage.tsx) — proper UTF-8 diacritics: "Đang chờ", "Đã duyệt", "Từ chối" |
| Vietnamese UI labels — AdminWallet.tsx | ⚠️ MINOR | [`AdminWallet.tsx:11-13`](frontend/src/pages/admin/AdminWallet.tsx) — STATUS_LABEL uses ASCII transliteration: `'Dang cho'`, `'Da duyet'`, `'Tu choi'` instead of `'Đang chờ'`, `'Đã duyệt'`, `'Từ chối'`. Multiple strings lack diacritics. C-07 specifies Vietnamese. |
| Notification messages match spec (Vietnamese) | ✅ PASS | BE notification titles/messages use full Vietnamese with diacritics: [`wallet.py:111-116`](backend/app/routers/wallet.py), [`wallet.py:234-240`](backend/app/routers/wallet.py), [`wallet.py:274-280`](backend/app/routers/wallet.py) |
| `datetime.utcnow()` deprecated usage | ⚠️ MINOR | [`wallet.py:227`](backend/app/routers/wallet.py) and [`wallet.py:268`](backend/app/routers/wallet.py) — `datetime.utcnow()` deprecated in Python 3.12+. Should use `datetime.now(timezone.utc)`. Non-blocking on Python 3.11 but tech debt. |
| `DepositRequest.note` / `admin_note` column type | ⚠️ MINOR | [`models.py:274-275`](backend/app/models.py) — uses `Column(String)` instead of spec-mandated `TEXT`. SQLite treats them identically but is technically inconsistent with the SQL definition in the spec. |

---

### 4. Edge Cases

| Case | Result | Evidence |
|------|--------|---------|
| Reject with empty admin_note | ✅ HANDLED | FE blocks empty reject at [`AdminWallet.tsx:68-71`](frontend/src/pages/admin/AdminWallet.tsx); BE defaults to "Không có lý do cụ thể" at [`wallet.py:270`](backend/app/routers/wallet.py) if null reaches API |
| Amount exactly 10000 VND — valid | ✅ PASS | Validator `assert 10000 <= v <= 100_000_000` at [`schemas.py:494`](backend/app/schemas.py) — boundary inclusive |
| Amount 9999 VND — rejected with 422 | ✅ PASS | Same validator; Pydantic raises `ValidationError` → FastAPI returns 422 |
| Amount exactly 100000000 VND — valid | ✅ PASS | Boundary inclusive in validator |
| Double approve (re-approve) → 409 | ✅ PASS | [`wallet.py:200-201`](backend/app/routers/wallet.py) |
| User token on admin endpoint | ✅ PASS | `get_current_admin` dependency returns 403 |

---

### 5. Issues Summary

| # | Severity | File | Line | Description |
|---|----------|------|------|-------------|
| I-01 | MINOR | [`AdminWallet.tsx`](frontend/src/pages/admin/AdminWallet.tsx) | 11–13, 69, 76, 94–96 | Admin UI STATUS_LABEL strings and multiple toast/heading strings use ASCII transliteration (no diacritics) instead of proper Vietnamese UTF-8. Violates C-07 cosmetically. |
| I-02 | MINOR | [`AdminWallet.tsx`](frontend/src/pages/admin/AdminWallet.tsx) | 68–71 | FE makes `admin_note` required for reject; spec EP-05 says "optional but recommended". FE is stricter — no functional regression but spec divergence. |
| I-03 | MINOR | [`types/index.ts`](frontend/src/types/index.ts) | 188–198 | `DepositRequest` interface missing `updated_at` field present in `DepositRequestOut` schema. Field not rendered so no runtime error, but type is incomplete vs backend contract. |
| I-04 | MINOR | [`wallet.py`](backend/app/routers/wallet.py) | 227, 268 | `datetime.utcnow()` deprecated since Python 3.12. Replace with `datetime.now(timezone.utc)`. |
| I-05 | MINOR | [`models.py`](backend/app/models.py) | 274–275 | `note` and `admin_note` use `Column(String)` instead of `Column(Text)` as specified in SQL definition. Functionally equivalent on SQLite but inconsistent with spec. |

**No BLOCKING or CRITICAL issues found.**  
**No security vulnerabilities found.**

---

### 6. Overall Verdict

> ## ✅ QC PASS
>
> All 18 acceptance criteria are satisfied (17 clean PASS, 1 minor spec divergence on AC-16 that is a UX improvement).  
> No security issues. No missing endpoints. Atomicity confirmed. Auth guards verified.  
> 5 minor non-blocking issues identified (I-01 through I-05) — cosmetic/tech-debt, all safe to ship.  
> **Recommended action:** Fix I-01 (Vietnamese diacritics in AdminWallet) in next patch for user-facing quality. I-02 through I-05 can be addressed as tech-debt cleanup.
>
> **Signal: `qc-pass → reviewer`**

---

*Audit completed: 2026-04-16T17:45 UTC+7*
