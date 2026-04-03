# GearShop Project

## Overview
E-commerce website for tech/gaming products (inspired by GearVN). Stack: FastAPI + SQLite (backend), React + TypeScript + Vite + Tailwind (frontend).

## Versions
- v1.0 — Core e-commerce (products, orders, wallet, auth, reviews, wishlist, coupons, notifications, banners, AI chatbot rule-based)
- v1.1 — **Real-time User↔Admin Live Chat** *(IN PROGRESS)*

---

## Task Board

### Pipeline: LIVE-CHAT-001 — Real-time User↔Admin Chat System
**Status:** IN PROGRESS  
**Started:** 2026-04-03

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| BA Spec | BA | ✅ DONE | Full spec in docs/research.md |
| BE Dev | BE Dev | ✅ DONE | models, schemas, router, WS — verified OK |
| FE Dev | FE Dev | ⏳ PENDING | Waiting BE |
| Integration | Integration | ⏳ PENDING | |
| Vision | Vision Parser | ⏳ PENDING | |
| QC | QC | ⏳ PENDING | |
| Reviewer | Reviewer | ⏳ PENDING | |

### Requirements
- User gửi tin nhắn qua ChatBox (tab "Liên hệ" tách biệt với AI bot)
- Admin xem danh sách conversation từ tất cả users
- Admin nhắn lại → User nhận real-time
- Real-time qua WebSocket (FastAPI WebSocket)
- Lưu lịch sử chat vào DB (bảng `support_conversations` + `support_messages`)
- Không xóa/thay thế AI chatbot cũ — thêm tab mới

### CHECKPOINT — 2026-04-03T16:32 UTC+7
- **DOING:** Delegating BA spec
- **DONE:** Codebase audit (models, schemas, chat.py, main.py, api.ts)
- **LEFT:** BA → BE → FE → Integration → QC → Reviewer
- **NEXT:** BA to produce spec with WebSocket contract
- **BLOCKERS:** None

---

## BA Specs — LIVE-CHAT-001

> Full spec: [`docs/research.md`](docs/research.md)

### Contract

**Goal:** Add real-time bidirectional User↔Admin support chat as a separate channel (second tab in ChatBox + new `/admin/chat` page) without touching the existing AI bot router or UI.

**Constraints:**
- FastAPI native WebSocket, no broker, SQLite only
- JWT auth via `?token=` query param on WS upgrade
- In-process connection manager (single Uvicorn process)
- Existing `POST /api/chat` and `ChatBox.tsx` AI content untouched

**Output:** Two new DB tables, one new BE router, one new WS endpoint, four new FE files, three modified FE files.

**Failure:** AI bot broken · user reads other user's messages · messages lost on disconnect · unauthenticated WS accepted

---

### DB Schema (new tables)

| Table | Key Fields |
|-------|-----------|
| `support_conversations` | `id`, `user_id FK→users`, `status(open\|closed)`, `unread_by_admin`, `unread_by_user`, `created_at`, `updated_at` |
| `support_messages` | `id`, `conversation_id FK→support_conversations`, `sender_id FK→users`, `sender_role(user\|admin)`, `content(Text)`, `is_read`, `created_at` |

---

### WebSocket Contract

| Direction | Frame `type` | Key Fields |
|-----------|-------------|-----------|
| User→Server | `user_message` | `content` (1-2000 chars) |
| Admin→Server | `admin_message` | `conversation_id`, `content` |
| Server→User | `new_message` | `message{}` |
| Server→Admin | `new_message` | `message{}`, `conversation{}` (with unread badge) |
| Server→Client | `error` | `code`, `message` |
| Server→Admin | `conversation_update` | `conversation{ id, status, unread_by_admin }` |

**WS URL:** `ws://localhost:8000/ws/support?token=<JWT>` (root-level mount on `app`)

---

### REST API Contract

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| `GET` | `/api/support/conversations` | Admin | List all conversations (paginated, filterable by status) |
| `GET` | `/api/support/conversations/{id}/messages` | Admin or owner | Get messages in conversation |
| `GET` | `/api/support/my-conversation` | User | Get own active conversation |
| `POST` | `/api/support/conversations/{id}/read` | Admin or owner | Mark conversation read |
| `PATCH` | `/api/support/conversations/{id}/status` | Admin | Close conversation |

---

### Frontend Components

| File | Type | Notes |
|------|------|-------|
| `frontend/src/components/Chat/SupportChatTab.tsx` | New component | Renders in ChatBox tab 2 |
| `frontend/src/hooks/useSupportChat.ts` | New hook | WS lifecycle, reconnect backoff |
| `frontend/src/pages/admin/AdminChat.tsx` | New page | `/admin/chat` — sidebar + thread |
| `frontend/src/lib/api.ts` | Modified | Add `supportApi` |
| `frontend/src/components/Chat/ChatBox.tsx` | Modified | Add tab bar, conditional render |
| `frontend/src/App.tsx` | Modified | Add `/admin/chat` route |
| `frontend/src/components/Layout/AdminLayout.tsx` | Modified | Add nav link |

---

### Acceptance Criteria (summary)

AC-01 Two tabs in ChatBox, AI tab unbroken · AC-02 User message saved to DB · AC-03 Admin receives real-time < 500ms · AC-04 Admin reply appears real-time in user ChatBox · AC-05 History persists across refresh · AC-06 Unread badge on admin sidebar · AC-07 Unread badge on ChatBox tab · AC-08 Closed conversation disables input · AC-09 Invalid JWT → WS close 4001 · AC-10 REST 401 for unauth · AC-11 REST 403 for wrong-user messages · AC-12 AI bot functional
