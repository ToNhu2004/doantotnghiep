# NTech — Code Map

## Backend (`backend/`)

### Entry Point
| File | Role |
|------|------|
| [`backend/app/main.py`](../backend/app/main.py) | FastAPI app, CORS, static files, router mounts, WS endpoint |

### Config & Infrastructure
| File | Role |
|------|------|
| [`backend/app/config.py`](../backend/app/config.py) | Pydantic settings (SECRET_KEY, ALGORITHM, DB URL, etc.) |
| [`backend/app/database.py`](../backend/app/database.py) | SQLAlchemy engine + `get_db` session factory |
| [`backend/app/auth.py`](../backend/app/auth.py) | JWT create/decode, `verify_password`, `get_password_hash`, `get_current_user`, `get_current_admin`, `get_optional_user` |

### Docker Runtime (`DOCKERIZE-001`)
| File | Role |
|------|------|
| [`backend/Dockerfile`](../backend/Dockerfile) | Python 3.11 container for FastAPI; installs [`requirements.txt`](../backend/requirements.txt); runs `uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload` |
| [`docker-compose.yml`](../docker-compose.yml) | Orchestrates `backend` + `frontend`, mounts source volumes for dev, exposes `8000/5173`, injects backend env (`DATABASE_URL`, `FRONTEND_URL`); **DOCKER-HOTFIX-001** uses `npm ci --include=dev` and grouped `socat` startup to keep `vite` available before `npm run dev` |
| [`backend/app/config.py`](../backend/app/config.py) | **DOCKER-HOTFIX-001**: `SettingsConfigDict(..., extra="ignore")` so unrelated `.env` keys do not crash startup while declared settings remain validated |

### Auth Runtime Compatibility (`AUTH-BCRYPT-HOTFIX-001`)
| File | Change | Safety |
|------|--------|--------|
| [`backend/requirements.txt`](../backend/requirements.txt) | Added explicit `bcrypt==4.0.1` pin alongside `passlib[bcrypt]==1.7.4` | Restores passlib bcrypt backend compatibility in Docker verify path without changing auth endpoint contract or password verification semantics |

### Models (`backend/app/models.py`)
| Model | Table | Key Fields |
|-------|-------|-----------|
| `User` | `users` | id, email, username, role(admin\|user), wallet_balance |
| `Category` | `categories` | id, name, slug |
| `Product` | `products` | id, name, price, stock, category_id |
| `Order` | `orders` | id, order_code, user_id, status, total_amount |
| `OrderItem` | `order_items` | id, order_id, product_id, quantity, unit_price |
| `Transaction` | `transactions` | id, user_id, order_id, type, amount |
| `Review` | `reviews` | id, user_id, product_id, rating |
| `Wishlist` | `wishlists` | id, user_id, product_id |
| `Coupon` | `coupons` | id, code, type, value |
| `Notification` | `notifications` | id, user_id, type, title, is_read |
| `Banner` | `banners` | id, title, image_url, sort_order |
| `SupportConversation` | `support_conversations` | id, user_id, status(open\|closed), unread_by_admin, unread_by_user *(NEW v1.1)* |
| `SupportMessage` | `support_messages` | id, conversation_id, sender_id, sender_role(user\|admin), content, is_read *(NEW v1.1)* |
| `DepositRequest` | `deposit_requests` | id, user_id, amount, status(pending\|approved\|rejected), note, admin_note, transaction_id, reviewed_by, reviewed_at *(NEW v1.2)* |

### Routers (`backend/app/routers/`)
| File | Prefix | Auth | Notes |
|------|--------|------|-------|
| [`auth.py`](../backend/app/routers/auth.py) | `/api/auth` | Public/User | Register, login, password reset |
| [`products.py`](../backend/app/routers/products.py) | `/api/products` | Public/Admin | CRUD products + categories |
| [`orders.py`](../backend/app/routers/orders.py) | `/api/orders` | User/Admin | Create order, status update |
| [`wallet.py`](../backend/app/routers/wallet.py) | `/api/wallet` | User/Admin | Deposit requests, transaction history; `POST /topup` disabled (410) *(v1.2)* |
| [`chat.py`](../backend/app/routers/chat.py) | `/api/chat` | Optional | AI bot (rule-based) — DO NOT MODIFY |
| [`admin.py`](../backend/app/routers/admin.py) | `/api/admin` | Admin | Stats, user management |
| [`reviews.py`](../backend/app/routers/reviews.py) | `/api/reviews` | User/Public | Product reviews |
| [`wishlist.py`](../backend/app/routers/wishlist.py) | `/api/wishlist` | User | Wishlist CRUD |
| [`coupons.py`](../backend/app/routers/coupons.py) | `/api/coupons` | User/Admin | Coupon apply + admin CRUD |
| [`notifications.py`](../backend/app/routers/notifications.py) | `/api/notifications` | User | Notification list + mark-read |
| [`banners.py`](../backend/app/routers/banners.py) | `/api/banners` | Public/Admin | Banner CRUD |
| [`support_chat.py`](../backend/app/routers/support_chat.py) | `/api/support` | User/Admin | **NEW v1.1** Live chat REST + `ConnectionManager` |

### WebSocket Endpoints
| URL | Handler | Notes |
|-----|---------|-------|
| `ws://host/ws/support?token=<JWT>` | [`websocket_support_endpoint()`](../backend/app/routers/support_chat.py) | **NEW v1.1** — in-process `ConnectionManager`, JWT auth via query param |

### API-CONTRACT — LIVE-CHAT-001 (v1.1)

#### REST
| Method | Path | Auth | Request | Response |
|--------|------|------|---------|----------|
| `GET` | `/api/support/conversations` | Admin | `?page=1&limit=20` | `PaginatedConversations` |
| `GET` | `/api/support/conversations/{id}/messages` | Admin or owner | `?page=1&limit=50` | `PaginatedMessages` |
| `GET` | `/api/support/my-conversation` | User | — | `{"conversation": SupportConversationOut \| null}` |
| `POST` | `/api/support/conversations/{id}/read` | Admin or owner | — | `{"ok": true}` |
| `PATCH` | `/api/support/conversations/{id}/status` | Admin | `{"status": "closed"}` | `SupportConversationOut` |

#### WebSocket Frames
| Direction | `type` | Extra Fields |
|-----------|--------|-------------|
| Client(user)→Server | `user_message` | `content` (max 2000 chars) |
| Client(admin)→Server | `admin_message` | `conversation_id`, `content` |
| Server→Client | `new_message` | `conversation_id`, `message{id,sender_id,sender_role,content,created_at}` |
| Server→Client | `conversation_update` | `conversation_id`, `status` |
| Server→Client | `error` | `detail` |

#### Error codes
| Code | Meaning |
|------|---------|
| WS close `4001` | Invalid/expired JWT on WS connect |
| HTTP `401` | Missing/invalid bearer token |
| HTTP `403` | Insufficient role or wrong conversation owner |
| HTTP `404` | Conversation not found |

---

### API-CONTRACT — WALLET-APPROVAL-001 (v1.2)

| Method | Path | Auth | Request Body | Response |
|--------|------|------|-------------|----------|
| `POST` | `/api/wallet/deposit` | User | `DepositRequestCreate {amount, note?}` | `201 DepositRequestOut` |
| `GET` | `/api/wallet/deposit` | User | `?page&limit&status` | `DepositRequestListResponse` |
| `GET` | `/api/wallet/admin/deposits` | Admin | `?page&limit&status&user_id` | `DepositRequestAdminListResponse` |
| `POST` | `/api/wallet/admin/deposits/{id}/approve` | Admin | `DepositRequestAction {admin_note?}` | `200 DepositRequestOut` |
| `POST` | `/api/wallet/admin/deposits/{id}/reject` | Admin | `DepositRequestAction {admin_note?}` | `200 DepositRequestOut` |
| `POST` | `/api/wallet/topup` | — | — | `410 Gone` (disabled) |

#### Error codes
| Code | Meaning |
|------|---------|
| HTTP `409` | Pending request already exists / Request already processed |
| HTTP `404` | Deposit request not found |
| HTTP `422` | Amount out of range (10,000–100,000,000 VND) |
| HTTP `403` | Non-admin accessing admin endpoints |
| HTTP `410` | `POST /topup` endpoint disabled |

---

## Frontend (`frontend/src/`)

### Pages — User

| File | Route | Notes |
|------|-------|-------|
| [`WalletPage.tsx`](../frontend/src/pages/user/WalletPage.tsx) | `/wallet` | **v1.2** Replaced instant topup with deposit request form; shows `My Deposit Requests` list with filter tabs; transaction history unchanged. Calls `depositApi.submit`, `depositApi.list`, `walletApi.transactions`. |

### Pages — Admin

| File | Route | Notes |
|------|-------|-------|
| [`AdminDashboard.tsx`](../frontend/src/pages/admin/AdminDashboard.tsx) | `/admin` | **CSV-EXPORT-001** Added `handleExportCSV` (4-section CSV: revenue by month, top products, order status, summary). BOM-prefixed `Blob` download. "Xuất CSV" button (`Download` icon, `#6B8FC4`) in chart card header. No new deps. |
| [`AdminWallet.tsx`](../frontend/src/pages/admin/AdminWallet.tsx) | `/admin/wallet` | **NEW v1.2** Deposit request management: stats summary, filter+search, table, approve/reject modals with admin note. Calls `depositApi.adminList`, `depositApi.approve`, `depositApi.reject`. |

### API Layer

| File | Export | Notes |
|------|--------|-------|
| [`lib/api.ts`](../frontend/src/lib/api.ts) | `depositApi` | **NEW v1.2** `submit`, `list`, `adminList`, `approve`, `reject`. `walletApi.topup` removed. |

### Types

| File | Types Added | Notes |
|------|------------|-------|
| [`types/index.ts`](../frontend/src/types/index.ts) | `DepositRequestStatus`, `DepositRequest`, `DepositRequestWithUser` | **NEW v1.2** |

### Routing & Navigation

| File | Change |
|------|--------|
| [`App.tsx`](../frontend/src/App.tsx) | Added `<Route path="wallet" element={<AdminWallet />} />` under `/admin` |
| [`AdminLayout.tsx`](../frontend/src/components/Layout/AdminLayout.tsx) | Added `{ path: '/admin/wallet', label: 'Quản lý ví', icon: Wallet }` nav item |
