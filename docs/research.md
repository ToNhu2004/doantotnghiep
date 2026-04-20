# Research & Specs — GearShop

---

## LIVE-CHAT-001 — Real-time User↔Admin Live Chat System

**Classification:** FEATURE  
**Date:** 2026-04-03  
**Author:** BA Agent  

---

## 1. Goal

Enable real-time bidirectional text communication between authenticated users and admin staff through a dedicated "Liên hệ hỗ trợ" support channel. This is **separate** from the existing rule-based AI bot at `POST /api/chat`. Users see a second tab in the existing `ChatBox` component; admins get a new `/admin/chat` page. All messages are persisted in SQLite and delivered in real-time via FastAPI WebSocket. No external message broker required.

---

## 2. Constraints

| # | Constraint |
|---|-----------|
| C-01 | FastAPI native `WebSocket` only — no Redis, no Celery, no external broker |
| C-02 | SQLite via SQLAlchemy — no new DB engine |
| C-03 | JWT auth for WebSocket passed as `?token=<jwt>` query param (HTTP headers not supported on WS upgrade) |
| C-04 | Existing `POST /api/chat` router (`backend/app/routers/chat.py`) must NOT be modified |
| C-05 | Existing `ChatBox.tsx` structure must NOT be broken — new tab is additive only |
| C-06 | One WebSocket connection per connected client; admin and user share same WS endpoint, role determined by JWT payload |
| C-07 | In-process connection manager (Python dict) holds active WS connections — acceptable for single-process Uvicorn; no horizontal scale requirement |
| C-08 | Message content is plain text only (no file upload in v1) |
| C-09 | No end-to-end encryption beyond HTTPS/WSS in production |

---

## 3. DB Schema

### 3.1 New Table: `support_conversations`

```sql
CREATE TABLE support_conversations (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status          TEXT    NOT NULL DEFAULT 'open',   -- 'open' | 'closed'
    unread_by_admin INTEGER NOT NULL DEFAULT 0,         -- count of msgs admin hasn't read
    unread_by_user  INTEGER NOT NULL DEFAULT 0,         -- count of msgs user hasn't read
    created_at      DATETIME DEFAULT (CURRENT_TIMESTAMP),
    updated_at      DATETIME DEFAULT (CURRENT_TIMESTAMP)
);
CREATE INDEX idx_support_conv_user ON support_conversations(user_id);
```

**SQLAlchemy Model fields:**

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `id` | Integer PK | No | auto | |
| `user_id` | Integer FK→users.id | No | — | one conversation per user (v1) |
| `status` | Enum('open','closed') | No | 'open' | admin can close |
| `unread_by_admin` | Integer | No | 0 | incremented on user message |
| `unread_by_user` | Integer | No | 0 | incremented on admin message |
| `created_at` | DateTime(tz) | No | func.now() | |
| `updated_at` | DateTime(tz) | No | func.now() | onupdate=func.now() |

**Relationships:**
- `conversation.user` → `User` (many-to-one)
- `conversation.messages` → `SupportMessage[]` (one-to-many)

> **Design note:** v1 enforces one active conversation per user. If a user's conversation is `closed` and they send a new message, a new conversation row is created. Enforced at API layer, not DB unique constraint (allows history of multiple closed conversations).

---

### 3.2 New Table: `support_messages`

```sql
CREATE TABLE support_messages (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL REFERENCES support_conversations(id) ON DELETE CASCADE,
    sender_id       INTEGER NOT NULL REFERENCES users(id),
    sender_role     TEXT    NOT NULL,   -- 'user' | 'admin'
    content         TEXT    NOT NULL,
    is_read         INTEGER NOT NULL DEFAULT 0,  -- SQLite bool
    created_at      DATETIME DEFAULT (CURRENT_TIMESTAMP)
);
CREATE INDEX idx_support_msg_conv ON support_messages(conversation_id);
CREATE INDEX idx_support_msg_created ON support_messages(created_at);
```

**SQLAlchemy Model fields:**

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `id` | Integer PK | No | auto | |
| `conversation_id` | Integer FK→support_conversations.id | No | — | |
| `sender_id` | Integer FK→users.id | No | — | user or admin user id |
| `sender_role` | Enum('user','admin') | No | — | denormalized for query speed |
| `content` | Text | No | — | plain text, max 2000 chars enforced at Pydantic layer |
| `is_read` | Boolean | No | False | True when recipient has read |
| `created_at` | DateTime(tz) | No | func.now() | |

**Relationships:**
- `message.conversation` → `SupportConversation` (many-to-one)
- `message.sender` → `User` (many-to-one)

---

### 3.3 User model addition

Add to [`backend/app/models.py`](backend/app/models.py) `User` class:

```python
support_conversations = relationship("SupportConversation", back_populates="user")
```

---

## 4. WebSocket Contract

### 4.1 Endpoint

```
WS ws://localhost:8000/ws/support?token=<JWT>
```

- **Path:** `/ws/support`
- **Auth:** JWT passed as `?token=<jwt_access_token>` query parameter
- **On connect:** Server decodes JWT, rejects with `4001` close code if invalid/expired
- **On connect (user):** Server looks up or creates the user's active conversation; joins connection to room `conv:{conversation_id}`
- **On connect (admin):** Server joins connection to admin broadcast room; does NOT auto-create a conversation

### 4.2 Connection Manager (in-process)

```
ConnectionManager:
  active_users: dict[conversation_id, WebSocket]   # one user per conv
  active_admins: set[WebSocket]                    # all connected admins
```

### 4.3 Message Frames — User → Server

```json
{
  "type": "user_message",
  "content": "Xin chào, tôi cần hỗ trợ về đơn hàng #GS-2024-001"
}
```

| Field | Type | Validation |
|-------|------|-----------|
| `type` | string | must be `"user_message"` |
| `content` | string | 1–2000 chars, stripped |

### 4.4 Message Frames — Admin → Server

```json
{
  "type": "admin_message",
  "conversation_id": 42,
  "content": "Xin chào, tôi sẽ hỗ trợ bạn ngay!"
}
```

| Field | Type | Validation |
|-------|------|-----------|
| `type` | string | must be `"admin_message"` |
| `conversation_id` | integer | must exist and be open |
| `content` | string | 1–2000 chars |

### 4.5 Message Frames — Server → User (push)

```json
{
  "type": "new_message",
  "message": {
    "id": 101,
    "conversation_id": 42,
    "sender_id": 1,
    "sender_role": "admin",
    "content": "Xin chào, tôi sẽ hỗ trợ bạn ngay!",
    "is_read": false,
    "created_at": "2026-04-03T16:30:00Z"
  }
}
```

### 4.6 Message Frames — Server → Admin (push, broadcast to all admins)

```json
{
  "type": "new_message",
  "message": {
    "id": 100,
    "conversation_id": 42,
    "sender_id": 7,
    "sender_role": "user",
    "content": "Xin chào, tôi cần hỗ trợ về đơn hàng",
    "is_read": false,
    "created_at": "2026-04-03T16:29:55Z"
  },
  "conversation": {
    "id": 42,
    "user_id": 7,
    "user_name": "nguyen_van_a",
    "unread_by_admin": 3
  }
}
```

> Admins receive the enriched frame (with `conversation` summary) so the sidebar can update the unread badge without a REST poll.

### 4.7 Server → Client: Error frame

```json
{
  "type": "error",
  "code": "CONV_CLOSED",
  "message": "Conversation is closed."
}
```

Error codes: `INVALID_TOKEN`, `CONV_CLOSED`, `CONTENT_TOO_LONG`, `CONV_NOT_FOUND`.

### 4.8 Server → Admin: Conversation status update

```json
{
  "type": "conversation_update",
  "conversation": {
    "id": 42,
    "status": "closed",
    "unread_by_admin": 0
  }
}
```

Sent when admin marks a conversation read or closes it.

---

## 5. REST API Contract

All REST endpoints are under `/api/support`. JWT via `Authorization: Bearer <token>` header (standard — same as all other routers).

---

### 5.1 `GET /api/support/conversations` — Admin: list all conversations

**Auth:** Admin only  
**Query params:** `?status=open|closed&page=1&limit=20`

**Response 200:**
```json
{
  "items": [
    {
      "id": 42,
      "user_id": 7,
      "user": { "id": 7, "username": "nguyen_van_a", "full_name": "Nguyễn Văn A", "email": "a@example.com" },
      "status": "open",
      "unread_by_admin": 3,
      "unread_by_user": 0,
      "last_message": "Xin chào, tôi cần hỗ trợ",
      "last_message_at": "2026-04-03T16:29:55Z",
      "created_at": "2026-04-03T10:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

---

### 5.2 `GET /api/support/conversations/{conversation_id}/messages` — Get messages in a conversation

**Auth:** Admin OR the conversation's owner user  
**Query params:** `?page=1&limit=50`  

**Response 200:**
```json
{
  "conversation_id": 42,
  "items": [
    {
      "id": 100,
      "conversation_id": 42,
      "sender_id": 7,
      "sender_role": "user",
      "content": "Xin chào, tôi cần hỗ trợ",
      "is_read": true,
      "created_at": "2026-04-03T16:29:55Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 50
}
```

**Errors:** `403` if user requests another user's conversation.

---

### 5.3 `GET /api/support/my-conversation` — User: get own active conversation

**Auth:** Authenticated user  
**Response 200:** Returns the user's current open conversation (or `null` if none exists).

```json
{
  "id": 42,
  "user_id": 7,
  "status": "open",
  "unread_by_user": 1,
  "created_at": "2026-04-03T10:00:00Z",
  "updated_at": "2026-04-03T16:30:00Z"
}
```

**If no open conversation:** `{ "conversation": null }`

---

### 5.4 `POST /api/support/conversations/{conversation_id}/read` — Mark conversation read

**Auth:** Admin OR conversation owner  
**Body:** none  
**Behavior:**
- If caller is admin → set `unread_by_admin = 0`, mark all messages with `sender_role='user'` in conversation as `is_read=True`
- If caller is user → set `unread_by_user = 0`, mark all messages with `sender_role='admin'` as `is_read=True`

**Response 200:** `{ "ok": true }`

---

### 5.5 `PATCH /api/support/conversations/{conversation_id}/status` — Admin: close conversation

**Auth:** Admin only  
**Body:**
```json
{ "status": "closed" }
```
**Response 200:** Updated conversation object.  
**Side-effect:** Broadcasts `conversation_update` frame to all connected admins via WebSocket connection manager.

---

## 6. Frontend Component Contract

### 6.1 Component Tree (new additions)

```
ChatBox.tsx (existing — modified to add tab)
├── AiBotTab (existing inline content, extracted to keep concerns separate)
└── SupportChatTab (NEW)
    ├── useSupportChat() hook
    └── SupportMessageList
        └── SupportMessageBubble

AdminChat.tsx (NEW page at /admin/chat)
├── ConversationSidebar
│   └── ConversationItem
└── ConversationThread
    ├── useSupportChat() hook (admin mode)
    └── SupportMessageList
        └── SupportMessageBubble
```

---

### 6.2 `SupportChatTab` Component

**File:** `frontend/src/components/Chat/SupportChatTab.tsx`  
**Purpose:** Renders inside `ChatBox.tsx` second tab "Liên hệ hỗ trợ"

**Props:** none (reads auth from `localStorage`)

**Internal state:**
```typescript
interface SupportMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  sender_role: 'user' | 'admin';
  content: string;
  is_read: boolean;
  created_at: string;
}

interface SupportConversation {
  id: number;
  status: 'open' | 'closed';
  unread_by_user: number;
}
```

**Behavior:**
1. On mount: call `GET /api/support/my-conversation` to load existing conversation
2. Load messages via `GET /api/support/conversations/{id}/messages` if conversation exists
3. Open WebSocket `ws://localhost:8000/ws/support?token=<JWT>`
4. On WS `new_message` frame → append to message list, scroll to bottom
5. On send: validate content (1–2000 chars), send WS frame `{ type: "user_message", content }`
6. On mount/focus: call `POST /api/support/conversations/{id}/read` to clear `unread_by_user`
7. If conversation is `closed` → show "Cuộc trò chuyện đã kết thúc" banner; input disabled

---

### 6.3 `AdminChat` Page

**File:** `frontend/src/pages/admin/AdminChat.tsx`  
**Route:** `/admin/chat`  
**Auth guard:** Admin only (same pattern as other admin pages)

**Props:** none

**Layout:** Two-column
- Left: `ConversationSidebar` — scrollable list of conversations, sorted by `last_message_at` DESC
- Right: `ConversationThread` — selected conversation messages + input

**Sidebar item shows:**
- User full name + username
- Preview of last message (truncated 60 chars)
- Timestamp (relative)
- Unread badge (`unread_by_admin > 0`)
- Status chip (open/closed)

**Thread behavior:**
1. On page mount: open WS `ws://localhost:8000/ws/support?token=<JWT>`
2. Fetch conversations `GET /api/support/conversations`
3. On WS `new_message` frame: update sidebar unread count; if currently viewing that conversation, append message + call read API
4. On WS `conversation_update` frame: update conversation status in sidebar
5. On select conversation: `GET /api/support/conversations/{id}/messages` + call `POST /api/support/conversations/{id}/read`
6. On send: validate, send WS frame `{ type: "admin_message", conversation_id, content }`
7. "Close Conversation" button → `PATCH /api/support/conversations/{id}/status`

---

### 6.4 `useSupportChat` Hook

**File:** `frontend/src/hooks/useSupportChat.ts`  
**Purpose:** Encapsulate WebSocket lifecycle (connect, reconnect, send, receive, cleanup)

```typescript
interface UseSupportChatOptions {
  mode: 'user' | 'admin';
  conversationId?: number;  // required for user mode
  onMessage: (frame: WsFrame) => void;
}

function useSupportChat(options: UseSupportChatOptions): {
  send: (frame: object) => void;
  connected: boolean;
  error: string | null;
}
```

**Reconnect strategy:** exponential backoff, max 5 retries, 1s → 2s → 4s → 8s → 16s.

---

### 6.5 API client additions

Add to [`frontend/src/lib/api.ts`](frontend/src/lib/api.ts):

```typescript
export const supportApi = {
  getMyConversation: () => api.get('/support/my-conversation'),
  getConversations: (params?: Record<string, unknown>) => api.get('/support/conversations', { params }),
  getMessages: (convId: number, params?: Record<string, unknown>) =>
    api.get(`/support/conversations/${convId}/messages`, { params }),
  markRead: (convId: number) => api.post(`/support/conversations/${convId}/read`),
  closeConversation: (convId: number) =>
    api.patch(`/support/conversations/${convId}/status`, { status: 'closed' }),
};
```

---

### 6.6 Tab addition to `ChatBox.tsx`

**Modification to** [`frontend/src/components/Chat/ChatBox.tsx`](frontend/src/components/Chat/ChatBox.tsx):

- Add state: `const [activeTab, setActiveTab] = useState<'ai' | 'support'>('ai')`
- Add tab bar below header: two buttons "AI Tư vấn" | "Liên hệ hỗ trợ"
- Conditionally render existing AI content OR `<SupportChatTab />` based on `activeTab`
- Add unread badge on "Liên hệ hỗ trợ" tab if `unread_by_user > 0`
- **Do NOT alter** existing AI bot message loop, `handleSend`, `chatApi.send`

---

### 6.7 Admin navigation addition

Add to [`frontend/src/components/Layout/AdminLayout.tsx`](frontend/src/components/Layout/AdminLayout.tsx):

```tsx
{ label: 'Live Chat', path: '/admin/chat', icon: <MessageSquare /> }
```

Add route to [`frontend/src/App.tsx`](frontend/src/App.tsx):

```tsx
<Route path="/admin/chat" element={<AdminRoute><AdminChat /></AdminRoute>} />
```

---

## 7. Pydantic Schemas (BE)

New schemas to add to [`backend/app/schemas.py`](backend/app/schemas.py):

```python
# ==================== SUPPORT CHAT SCHEMAS ====================

class SupportConversationStatus(str, enum.Enum):
    open = "open"
    closed = "closed"

class SupportSenderRole(str, enum.Enum):
    user = "user"
    admin = "admin"

class SupportMessageOut(BaseModel):
    id: int
    conversation_id: int
    sender_id: int
    sender_role: str
    content: str
    is_read: bool
    created_at: datetime
    class Config:
        from_attributes = True

class SupportConversationOut(BaseModel):
    id: int
    user_id: int
    status: str
    unread_by_admin: int
    unread_by_user: int
    created_at: datetime
    updated_at: Optional[datetime]
    class Config:
        from_attributes = True

class SupportConversationListItem(SupportConversationOut):
    user: UserOut
    last_message: Optional[str]
    last_message_at: Optional[datetime]

class ConversationStatusUpdate(BaseModel):
    status: str  # 'closed' only in v1

    @validator('status')
    def valid_status(cls, v):
        assert v == 'closed', "Only 'closed' is valid"
        return v

class PaginatedMessages(BaseModel):
    conversation_id: int
    items: List[SupportMessageOut]
    total: int
    page: int
    limit: int

class PaginatedConversations(BaseModel):
    items: List[SupportConversationListItem]
    total: int
    page: int
    limit: int
```

---

## 8. New Backend Router

**File:** `backend/app/routers/support_chat.py`  
**Prefix:** `/support`  
**Tags:** `["Support Chat"]`

Mount in [`backend/app/main.py`](backend/app/main.py):
```python
from app.routers import support_chat
app.include_router(support_chat.router, prefix="/api")
```

WebSocket endpoint lives in the same router file:
```python
@router.websocket("/ws/support")
async def websocket_support(websocket: WebSocket, token: str = Query(...), db: Session = Depends(get_db)):
    ...
```

> **Note:** The WS endpoint path after mounting becomes `ws://host/api/support/ws/support` — this is the canonical URL. Alternatively, mount the WS at root level in main.py as `app.add_websocket_route("/ws/support", ...)` to get the cleaner `ws://host/ws/support`. **Spec mandates: `/ws/support` (root-level mount)** for cleaner client URL.

**Final canonical WS URL:** `ws://localhost:8000/ws/support?token=<JWT>`  
Mounted directly on the `app` instance (not under `/api` prefix) using `@app.websocket("/ws/support")` in `main.py`.

---

## 9. Output / Acceptance Criteria

| AC | Criterion |
|----|-----------|
| AC-01 | User sees "Liên hệ hỗ trợ" tab in ChatBox without breaking "AI Tư vấn" tab |
| AC-02 | User sends message → message row written to `support_messages` with `sender_role='user'` |
| AC-03 | Admin receives the message in real-time (< 500ms on localhost) without page refresh |
| AC-04 | Admin reply appears in user's `SupportChatTab` in real-time |
| AC-05 | Chat history survives page refresh (loaded from REST, not WS) |
| AC-06 | `unread_by_admin` badge visible on `/admin/chat` sidebar item |
| AC-07 | `unread_by_user` badge visible on ChatBox "Liên hệ hỗ trợ" tab button |
| AC-08 | Admin can close a conversation; user sees closed state; input disabled |
| AC-09 | WS connection rejected (close code 4001) if JWT missing or expired |
| AC-10 | Unauthenticated user cannot reach `/api/support/*` REST endpoints (401) |
| AC-11 | User cannot read another user's conversation messages (403) |
| AC-12 | `POST /api/chat` (AI bot) remains unmodified and functional |

---

## 10. Failure Conditions (Must NOT Happen)

| # | Failure |
|---|---------|
| F-01 | Existing AI bot (`POST /api/chat`) is altered or broken |
| F-02 | `ChatBox.tsx` AI tab state/logic is modified |
| F-03 | Unauthenticated WebSocket connection is accepted |
| F-04 | User A can read or receive User B's support messages |
| F-05 | Messages lost on WS disconnect (REST persistence must be source of truth) |
| F-06 | Admin WS frame sent to wrong user's connection |
| F-07 | App crashes if WS is unavailable (FE must degrade gracefully, show error state) |
| F-08 | Unbounded message growth — no server-side content length check |
| F-09 | `support_conversations` / `support_messages` tables missing after `Base.metadata.create_all()` |
| F-10 | Admin page accessible by non-admin role |

---

## 11. File Impact Summary

| File | Action | Owner |
|------|--------|-------|
| `backend/app/models.py` | ADD `SupportConversation`, `SupportMessage` models; ADD relationship on `User` | BE Dev |
| `backend/app/schemas.py` | ADD support chat Pydantic schemas | BE Dev |
| `backend/app/routers/support_chat.py` | CREATE — REST endpoints + WS connection manager | BE Dev |
| `backend/app/main.py` | ADD `@app.websocket("/ws/support")`; include `support_chat` router | BE Dev |
| `frontend/src/components/Chat/ChatBox.tsx` | ADD tab bar + conditional render `SupportChatTab` | FE Dev |
| `frontend/src/components/Chat/SupportChatTab.tsx` | CREATE | FE Dev |
| `frontend/src/hooks/useSupportChat.ts` | CREATE | FE Dev |
| `frontend/src/pages/admin/AdminChat.tsx` | CREATE | FE Dev |
| `frontend/src/lib/api.ts` | ADD `supportApi` object | FE Dev |
| `frontend/src/App.tsx` | ADD route `/admin/chat` | FE Dev |
| `frontend/src/components/Layout/AdminLayout.tsx` | ADD "Live Chat" nav link | FE Dev |

---

*spec-ready → pm*

---

## WALLET-APPROVAL-001 � N?p ti?n v� v?i ph� duy?t Admin

**Classification:** FEATURE  
**Date:** 2026-04-16  
**Author:** BA Agent  

---

## 1. Goal / Constraints / Output / Failure Contract

### Goal
Replace the instant topup flow with an approval-gated deposit request workflow.
User submits request, admin is notified, admin approves or rejects, and only on approval is wallet balance credited.

### Constraints

| # | Constraint |
|---|-----------|
| C-01 | SQLite via SQLAlchemy - no new DB engine |
| C-02 | `POST /api/wallet/topup` (instant) MUST be disabled after this feature ships |
| C-03 | `POST /api/wallet/admin/topup/{user_id}` (admin direct topup) stays unchanged |
| C-04 | A deposit request status is immutable once it leaves `pending` |
| C-05 | Wallet credit + status update + Transaction creation in ONE DB transaction |
| C-06 | Amount min: 10,000 VND; max: 100,000,000 VND per request |
| C-07 | Notifications in Vietnamese for both admin and user |
| C-08 | Admin notifications target all users with role=admin in DB |

### Output (Definition of Done)

- Table `deposit_requests` exists in DB after `Base.metadata.create_all()`
- 5 API endpoints work correctly with proper auth and business logic
- `WalletPage.tsx` shows request form + pending requests list
- `AdminWallet.tsx` exists at `/admin/wallet` with approve/reject actions
- Vietnamese notifications created for admin and user on state changes

### Failure (Must NOT Happen)

- Wallet balance credited without admin approval
- A request approved or rejected more than once
- Old `POST /api/wallet/topup` still works after feature is deployed
- Wallet credit and Transaction creation in separate DB transactions

---

## 2. New DB Table: `deposit_requests`

### 2.1 SQL Definition

```sql
CREATE TABLE deposit_requests (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount       REAL    NOT NULL CHECK (amount >= 10000 AND amount <= 100000000),
    status       TEXT    NOT NULL DEFAULT 'pending',  -- 'pending'|'approved'|'rejected'
    note         TEXT,                                   -- optional note from user
    admin_note   TEXT,                                   -- optional note from admin
    reviewed_by  INTEGER REFERENCES users(id),            -- admin user id
    reviewed_at  DATETIME,
    transaction_id INTEGER REFERENCES transactions(id),   -- set when approved
    created_at   DATETIME DEFAULT (CURRENT_TIMESTAMP),
    updated_at   DATETIME DEFAULT (CURRENT_TIMESTAMP)
);
CREATE INDEX idx_deposit_req_user ON deposit_requests(user_id);
CREATE INDEX idx_deposit_req_status ON deposit_requests(status);
CREATE INDEX idx_deposit_req_created ON deposit_requests(created_at);
```

### 2.2 Field Descriptions

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `id` | Integer PK | No | auto | |
| `user_id` | Integer FK->users.id | No | - | CASCADE delete |
| `amount` | Float | No | - | 10000..100000000 VND |
| `status` | Enum | No | 'pending' | 'pending','approved','rejected' |
| `note` | Text | Yes | null | User-supplied reason/note |
| `admin_note` | Text | Yes | null | Admin rejection/approval note |
| `reviewed_by` | Integer FK->users.id | Yes | null | Admin user who acted |
| `reviewed_at` | DateTime | Yes | null | Timestamp of action |
| `transaction_id` | Integer FK->transactions.id | Yes | null | Set on approval |
| `created_at` | DateTime(tz) | No | func.now() | |
| `updated_at` | DateTime(tz) | No | func.now() | onupdate=func.now() |

### 2.3 Enum: `DepositRequestStatus`

```python
class DepositRequestStatus(str, enum.Enum):
    pending  = 'pending'
    approved = 'approved'
    rejected = 'rejected'
```

### 2.4 SQLAlchemy Relationships

- `DepositRequest.user` -> `User` (many-to-one)
- `DepositRequest.reviewer` -> `User` (many-to-one, FK=reviewed_by)
- `DepositRequest.transaction` -> `Transaction` (one-to-one, FK=transaction_id)
- Add to `User`: `deposit_requests = relationship('DepositRequest', back_populates='user', foreign_keys='DepositRequest.user_id')`

---

## 3. REST API Contract

All endpoints under prefix `/api/wallet`. Auth via `Authorization: Bearer <token>` header.

---

### EP-01 `POST /api/wallet/deposit` - User: Submit Deposit Request

**Auth:** Authenticated user (role=user or admin)

**Request Body:**
```json
{
  "amount": 500000,
  "note": "Nap tien de mua hang"
}
```

**Validations:** `amount` >= 10000, <= 100000000; `note` optional, max 500 chars.

**Response 201:**
```json
{
  "id": 1,
  "user_id": 7,
  "amount": 500000,
  "status": "pending",
  "note": "Nap tien de mua hang",
  "admin_note": null,
  "reviewed_by": null,
  "reviewed_at": null,
  "transaction_id": null,
  "created_at": "2026-04-16T08:00:00Z",
  "updated_at": "2026-04-16T08:00:00Z"
}
```

**Side-effects:**
- Creates `deposit_requests` row with status='pending'
- Creates `Notification` for every admin user: title='Yeu cau nap tien moi', type='system'

**Errors:** 400 if amount out of range; 422 on validation failure.

---

### EP-02 `GET /api/wallet/deposit` - User: Get Own Deposit Requests

**Auth:** Authenticated user

**Query params:** `?page=1&limit=20&status=pending|approved|rejected` (status optional)

**Response 200:**
```json
{
  "items": [
    {
      "id": 1, "user_id": 7, "amount": 500000, "status": "pending",
      "note": "Nap tien", "admin_note": null, "reviewed_by": null,
      "reviewed_at": null, "transaction_id": null,
      "created_at": "2026-04-16T08:00:00Z", "updated_at": "2026-04-16T08:00:00Z"
    }
  ],
  "total": 1, "page": 1, "pages": 1
}
```

---

### EP-03 `GET /api/wallet/admin/deposits` - Admin: List All Deposit Requests

**Auth:** Admin only

**Query params:** `?page=1&limit=20&status=pending|approved|rejected&user_id=7` (all optional)

**Response 200:**
```json
{
  "items": [
    {
      "id": 1, "user_id": 7, "amount": 500000, "status": "pending",
      "note": "Nap tien", "admin_note": null, "reviewed_by": null,
      "reviewed_at": null, "transaction_id": null,
      "created_at": "2026-04-16T08:00:00Z", "updated_at": "2026-04-16T08:00:00Z",
      "user": {"id": 7, "username": "user01", "full_name": "Nguyen Van A", "email": "a@ex.com"}
    }
  ],
  "total": 1, "page": 1, "pages": 1
}
```

---

### EP-04 `POST /api/wallet/admin/deposits/{deposit_id}/approve` - Admin: Approve Request

**Auth:** Admin only

**Request Body:**
```json
{ "admin_note": "Da kiem tra va xac nhan" }
```
(`admin_note` optional, max 500 chars)

**Business Logic (atomic DB transaction):**
1. Load `deposit_requests` by id; 404 if not found
2. 409 Conflict if `status != 'pending'`
3. Set `status = 'approved'`, `reviewed_by = admin.id`, `reviewed_at = now()`
4. `balance_before = user.wallet_balance`
5. `user.wallet_balance += amount`
6. Create `Transaction(type='topup', amount=amount, balance_before, balance_after, description='Nap tien duoc duyet #id')`
7. Set `deposit_request.transaction_id = transaction.id`
8. `db.commit()`
9. Create `Notification` for user: title='Yeu cau nap tien duoc chap thuan', type='system', link='/wallet'

**Response 200:** Updated `DepositRequestOut` object with `status='approved'`.

**Errors:** 404 not found; 409 already processed; 403 non-admin.

---

### EP-05 `POST /api/wallet/admin/deposits/{deposit_id}/reject` - Admin: Reject Request

**Auth:** Admin only

**Request Body:**
```json
{ "admin_note": "Khong du thong tin xac minh" }
```
(`admin_note` optional but recommended)

**Business Logic:**
1. Load `deposit_requests` by id; 404 if not found
2. 409 Conflict if `status != 'pending'`
3. Set `status = 'rejected'`, `reviewed_by = admin.id`, `reviewed_at = now()`, `admin_note = note`
4. `db.commit()` (NO wallet change, NO transaction record)
5. Create `Notification` for user: title='Yeu cau nap tien bi tu choi', type='system', link='/wallet'

**Response 200:** Updated `DepositRequestOut` object with `status='rejected'`.

**Errors:** 404 not found; 409 already processed; 403 non-admin.

---

## 4. Pydantic Schemas

Add to `backend/app/schemas.py`:

```python
# ==================== DEPOSIT REQUEST SCHEMAS ====================

class DepositRequestCreate(BaseModel):
    amount: float
    note: Optional[str] = None

    @validator('amount')
    def amount_in_range(cls, v):
        assert 10000 <= v <= 100_000_000, 'Amount must be between 10,000 and 100,000,000 VND'
        return v

    @validator('note')
    def note_max_length(cls, v):
        if v: assert len(v) <= 500, 'Note max 500 characters'
        return v


class DepositRequestOut(BaseModel):
    id: int
    user_id: int
    amount: float
    status: str
    note: Optional[str]
    admin_note: Optional[str]
    reviewed_by: Optional[int]
    reviewed_at: Optional[datetime]
    transaction_id: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class DepositRequestWithUser(DepositRequestOut):
    user: UserOut


class DepositRequestAction(BaseModel):
    admin_note: Optional[str] = None

    @validator('admin_note')
    def note_max_length(cls, v):
        if v: assert len(v) <= 500, 'Admin note max 500 characters'
        return v


class DepositRequestListResponse(BaseModel):
    items: List[DepositRequestOut]
    total: int
    page: int
    pages: int


class DepositRequestAdminListResponse(BaseModel):
    items: List[DepositRequestWithUser]
    total: int
    page: int
    pages: int
```

---

## 5. Frontend Components

### 5.1 `WalletPage.tsx` Changes

**File:** `frontend/src/pages/user/WalletPage.tsx`

**Changes:**
- REMOVE: `handleTopup()` function and the instant topup form (`POST /api/wallet/topup`)
- REMOVE: the note '* Tien nap duoc cong ngay vao tai khoan.'
- ADD: Deposit Request Form section (replaces old topup form):
  - Title: 'Gui yeu cau nap tien'
  - Quick-select buttons: same TOPUP_AMOUNTS array
  - Input for amount (min 10000)
  - Optional textarea for note (max 500 chars)
  - Submit button: 'Gui yeu cau'
  - On success: show toast 'Yeu cau nap tien da duoc gui, cho admin phe duyet'
  - On success: refresh deposit requests list
- ADD: Deposit Requests History section (above Transaction history):
  - Title: 'Lich su yeu cau nap tien'
  - Status chips: 'Cho duyet' (yellow), 'Da duyet' (green), 'Tu choi' (red)
  - Shows: amount, note, admin_note, created_at, reviewed_at, status
  - Calls: `depositApi.getMyRequests({ page: 1, limit: 10 })`
- KEEP: Balance card, Transaction history section unchanged

---

### 5.2 New Page: `AdminWallet.tsx`

**File:** `frontend/src/pages/admin/AdminWallet.tsx`
**Route:** `/admin/wallet`
**Auth guard:** Admin only (AdminRoute wrapper)

**Layout:**
- Page title: 'Quan ly nap tien' with Wallet icon
- Filter tabs: 'Cho duyet' | 'Da duyet' | 'Tu choi' | 'Tat ca'
- Table columns: STT, Ho ten, Email, So tien, Ghi chu, Ngay gui, Trang thai, Hanh dong
- 'Hanh dong' column: 'Duyet' (green btn) + 'Tu choi' (red btn) - only visible when status='pending'
- On 'Duyet' click: show modal with optional admin_note input, confirm button calls `depositApi.approve(id, note)`
- On 'Tu choi' click: show modal with optional admin_note input, confirm button calls `depositApi.reject(id, note)`
- After action: refresh list, show toast 'Da duyet' or 'Da tu choi'
- Pagination: page/limit controls

**State:**
```typescript
interface DepositRequest {
  id: number; user_id: number; amount: number; status: 'pending'|'approved'|'rejected';
  note: string|null; admin_note: string|null; reviewed_by: number|null;
  reviewed_at: string|null; transaction_id: number|null;
  created_at: string; updated_at: string;
  user?: { id: number; username: string; full_name: string; email: string; };
}
```

---

### 5.3 `api.ts` Additions (`depositApi`)

Add to `frontend/src/lib/api.ts`:

```typescript
export const depositApi = {
  // User: submit a deposit request
  submitRequest: (data: { amount: number; note?: string }) =>
    api.post('/wallet/deposit', data),

  // User: get own deposit requests
  getMyRequests: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/wallet/deposit', { params }),

  // Admin: list all deposit requests
  getAllRequests: (params?: { page?: number; limit?: number; status?: string; user_id?: number }) =>
    api.get('/wallet/admin/deposits', { params }),

  // Admin: approve a request
  approve: (depositId: number, admin_note?: string) =>
    api.post(`/wallet/admin/deposits/${depositId}/approve`, { admin_note }),

  // Admin: reject a request
  reject: (depositId: number, admin_note?: string) =>
    api.post(`/wallet/admin/deposits/${depositId}/reject`, { admin_note }),
};
```

---

### 5.4 `App.tsx` Route Addition

Add import:
```tsx
import AdminWallet from './pages/admin/AdminWallet';
```

Add route inside the AdminLayout route group:
```tsx
<Route path="/admin/wallet" element={<AdminRoute><AdminWallet /></AdminRoute>} />
```

---

### 5.5 `AdminLayout.tsx` Nav Link Addition

Add to `navItems` array in `frontend/src/components/Layout/AdminLayout.tsx`:
```tsx
{ path: '/admin/wallet', label: 'Quan ly nap tien', icon: Wallet },
```
Add `Wallet` to the lucide-react import.

---

## 6. Acceptance Criteria

| AC | Criterion |
|----|----------|
| AC-01 | User submits deposit request -> row created in `deposit_requests` with status='pending' |
| AC-02 | On submission, every admin user receives a Notification row in DB |
| AC-03 | `WalletPage.tsx` shows the deposit request form (no instant topup) |
| AC-04 | `WalletPage.tsx` lists user's deposit requests with correct status chips |
| AC-05 | Admin sees all deposit requests at `/admin/wallet` with user info |
| AC-06 | Admin can filter requests by status (pending/approved/rejected) |
| AC-07 | Admin approves -> user wallet_balance increases by request amount |
| AC-08 | Admin approves -> Transaction record created with type='topup' |
| AC-09 | Admin approves -> user receives Notification 'Yeu cau nap tien duoc chap thuan' |
| AC-10 | Admin rejects -> user wallet_balance unchanged; no Transaction created |
| AC-11 | Admin rejects -> user receives Notification 'Yeu cau nap tien bi tu choi' |
| AC-12 | Attempting to approve/reject an already-processed request returns HTTP 409 |
| AC-13 | `POST /api/wallet/topup` returns 404 or 410 (endpoint removed/disabled) |
| AC-14 | Non-admin user cannot access `GET /api/wallet/admin/deposits` (403) |
| AC-15 | Unauthenticated user cannot access any deposit endpoint (401) |
| AC-16 | Amount < 10,000 or > 100,000,000 returns HTTP 422 |
| AC-17 | deposit_requests table and DepositRequestStatus enum exist after DB migration |
| AC-18 | Approve action is atomic: wallet credit + Transaction + status update all succeed or all rollback |

---

## 7. Notification Messages (Vietnamese)

### 7.1 To Admin (on new deposit request submitted)

| Field | Value |
|-------|-------|
| `type` | `system` |
| `title` | `Yeu cau nap tien moi` |
| `message` | `Nguoi dung {full_name} ({username}) yeu cau nap {amount} VND. Vui long kiem tra va phe duyet.` |
| `link` | `/admin/wallet` |

### 7.2 To User (on approval)

| Field | Value |
|-------|-------|
| `type` | `system` |
| `title` | `Yeu cau nap tien duoc chap thuan` |
| `message` | `Yeu cau nap {amount} VND cua ban da duoc admin chap thuan. So du vi da duoc cap nhat.` |
| `link` | `/wallet` |

### 7.3 To User (on rejection)

| Field | Value |
|-------|-------|
| `type` | `system` |
| `title` | `Yeu cau nap tien bi tu choi` |
| `message` | `Yeu cau nap {amount} VND cua ban da bi tu choi. Ly do: {admin_note or 'Khong co ly do cu the'}. Vui long lien he admin de biet them chi tiet.` |
| `link` | `/wallet` |

---

## 8. File Impact Summary

| File | Action | Owner |
|------|--------|-------|
| `backend/app/models.py` | ADD `DepositRequestStatus` enum + `DepositRequest` model; ADD `deposit_requests` relationship on `User` | BE Dev |
| `backend/app/schemas.py` | ADD `DepositRequestCreate`, `DepositRequestOut`, `DepositRequestWithUser`, `DepositRequestAction`, list response schemas | BE Dev |
| `backend/app/routers/wallet.py` | DISABLE `POST /topup`; ADD 5 new deposit request endpoints | BE Dev |
| `frontend/src/pages/user/WalletPage.tsx` | REPLACE instant topup with request form + pending list | FE Dev |
| `frontend/src/pages/admin/AdminWallet.tsx` | CREATE new admin page | FE Dev |
| `frontend/src/lib/api.ts` | ADD `depositApi` object | FE Dev |
| `frontend/src/App.tsx` | ADD route `/admin/wallet` | FE Dev |
| `frontend/src/components/Layout/AdminLayout.tsx` | ADD 'Quan ly nap tien' nav item with Wallet icon | FE Dev |

---

*spec-ready -> pm*
