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
