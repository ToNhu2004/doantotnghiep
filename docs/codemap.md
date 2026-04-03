# GearShop — Code Map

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
| [`backend/app/auth.py`](../backend/app/auth.py) | JWT create/decode, `get_current_user`, `get_current_admin`, `get_optional_user` |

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

### Routers (`backend/app/routers/`)
| File | Prefix | Auth | Notes |
|------|--------|------|-------|
| [`auth.py`](../backend/app/routers/auth.py) | `/api/auth` | Public/User | Register, login, password reset |
| [`products.py`](../backend/app/routers/products.py) | `/api/products` | Public/Admin | CRUD products + categories |
| [`orders.py`](../backend/app/routers/orders.py) | `/api/orders` | User/Admin | Create order, status update |
| [`wallet.py`](../backend/app/routers/wallet.py) | `/api/wallet` | User | Top-up, transaction history |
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
