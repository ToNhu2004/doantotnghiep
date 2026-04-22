# NTech Project

## Overview
E-commerce website for tech/gaming products. Brand: **NTech** (rebranded from GearShop). Stack: FastAPI + SQLite (backend), React + TypeScript + Vite + Tailwind (frontend). Primary color: `#6B8FC4` (steel blue).

## Versions
- v1.0 — Core e-commerce (products, orders, wallet, auth, reviews, wishlist, coupons, notifications, banners, AI chatbot rule-based)
- v1.1 — **Real-time User↔Admin Live Chat** *(IN PROGRESS)*

---

## Task Board

### Pipeline: AUTH-BCRYPT-HOTFIX-001 — Fix Login 500 in Docker (passlib/bcrypt)
**Status:** ❌ FAIL (environment/dependency build blocker)
**Started:** 2026-04-21

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| PM Triage | PM | ✅ DONE | Captured backend runtime traceback from docker logs (`POST /api/auth/login` => 500) |
| BE Dev Fix | BE Dev | ✅ DONE | Pinned `bcrypt==4.0.1` to restore passlib bcrypt backend compatibility without changing auth API behavior |
| Integration Verify | Integration | ❌ FAIL | Re-test blocked: backend image build did not complete, stack never reached running state |

### Requirements
- Sửa lỗi đăng nhập backend trong Docker: `POST /api/auth/login` trả 500
- Loại bỏ lỗi `error reading bcrypt version` và crash trong `passlib.handlers.bcrypt`
- Xác nhận login hoạt động lại và không ảnh hưởng luồng auth hiện có

### API-CONTRACT — AUTH-BCRYPT-HOTFIX-001

| Surface | Before | After | Contract/Safety |
|---------|--------|-------|-----------------|
| Python deps in [`backend/requirements.txt`](../backend/requirements.txt) | `passlib[bcrypt]==1.7.4` allowed resolver to install incompatible `bcrypt` (4.1.x), causing passlib backend init failure in login verify path | Keep `passlib[bcrypt]==1.7.4` and explicitly pin `bcrypt==4.0.1` | Login endpoint contract unchanged (`POST /api/auth/login` request/response/status behavior remains same). Only backend runtime compatibility is fixed so existing bcrypt hashes continue to verify correctly. |

### Integration Results — AUTH-BCRYPT-HOTFIX-001

**Verdict: ❌ FAIL**
**Date:** 2026-04-21T01:50 UTC+7
**Tier:** Tier 1 (compose runtime + login endpoint validation)

| Check | Result | Evidence |
|-------|--------|----------|
| Backend rebuild with bcrypt pin | ❌ FAIL | Rebuild repeatedly stalled/fell back while downloading heavy transitive packages during `docker compose build --no-cache backend` (multiple active terminals showed long-running pip downloads) |
| Compose service status | ❌ FAIL | `docker compose ps` and `docker compose ps -a` returned empty service list from project context (no backend/frontend containers started) |
| Backend health | ❌ FAIL | `curl http://localhost:8000/` returned HTTP code `000` (connection failed) |
| Frontend health | ❌ FAIL | Not reachable because stack never started from this project retest run |
| Login valid credentials (`user@gearshop.vn` / `user123`) | ❌ BLOCKED | Could not execute contract check because backend endpoint was unreachable |
| Login invalid password | ❌ BLOCKED | Could not execute negative auth check because backend endpoint was unreachable |
| Bcrypt/passlib traceback on runtime startup | ❌ NOT VERIFIABLE | `docker compose logs backend --tail 80` produced no runtime logs since backend container did not come up |

### CHECKPOINT — 2026-04-21T01:50 UTC+7
- **DOING:** Đóng vòng Integration re-test cho AUTH-BCRYPT-HOTFIX-001
- **DONE:** Xác nhận dependency pin tồn tại trong [`backend/requirements.txt`](../backend/requirements.txt) (`passlib[bcrypt]==1.7.4`, `bcrypt==4.0.1`), chạy lại chuỗi lệnh rebuild/restart nhiều lần
- **LEFT:** Khôi phục build thành công để chạy được backend/frontend rồi re-test login 200/401
- **NEXT:** Signal `integration-fail-rollback` → PM
- **BLOCKERS:** Backend image build did not complete; services never reached running state in this retest window

---

### Pipeline: DOC-LONGFORM-001 — Expand Thesis to Full Detailed Version (~30 pages)
**Status:** ✅ DONE
**Started:** 2026-04-21

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| PM Init | PM | ✅ DONE | Captured request to expand thesis content with detailed theory (~30 pages target) |
| BA Longform Draft | BA | ✅ DONE | Added full long-form thesis content in **BA Specs — DOC-LONGFORM-001** |
| Doc Apply | Code | ✅ DONE | Generated [`Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong_Ban_Day_Du_30_Trang.docx`](../Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong_Ban_Day_Du_30_Trang.docx) |

### Requirements
- Sửa file [`Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong.docx`](../Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong.docx) thành bản đầy đủ chi tiết
- Nội dung lý thuyết mở rộng, dễ hiểu, có chiều sâu học thuật
- Mục tiêu dung lượng tương đương khoảng 30 trang Word (phụ thuộc font/spacing)

### CHECKPOINT — 2026-04-21T00:37 UTC+7
- **DOING:** Đóng pipeline DOC-LONGFORM-001 và bàn giao bản đầy đủ
- **DONE:** BA soạn bản dài chi tiết (~30 trang tương đương nội dung), Code áp vào Word và tạo [`Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong_Ban_Day_Du_30_Trang.docx`](../Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong_Ban_Day_Du_30_Trang.docx)
- **LEFT:** User rà soát format Word (font/line spacing) để chốt đúng số trang mong muốn
- **NEXT:** Dùng bản “Ban_Day_Du_30_Trang” làm bản chính để chỉnh sửa cuối
- **BLOCKERS:** None

---

### Pipeline: DOCKER-HOTFIX-001 — Fix Compose Runtime Errors (vite + env)
**Status:** IN PROGRESS
**Started:** 2026-04-21

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| PM Triage | PM | ✅ DONE | Captured runtime logs from user compose output |
| BE Dev Patch | BE Dev | ✅ DONE | Patched compose startup for frontend `vite` and backend settings extra env handling |
| Integration Verify | Integration | ✅ DONE | Re-ran [`docker compose up --build`](../docker-compose.yml), validated both services and HTTP reachability |

### Requirements
- Sửa lỗi frontend container: `sh: vite: not found`
- Sửa lỗi backend container: Pydantic Settings reject extra env vars
- Chạy lại compose thành công với backend + frontend cùng lên

### API-CONTRACT — DOCKER-HOTFIX-001

| Surface | Before | After | Contract/Safety |
|---------|--------|-------|-----------------|
| `frontend` service command in [`docker-compose.yml`](../docker-compose.yml) | `npm install` + background `socat` without grouping | `npm ci --include=dev` + grouped `(socat ... &) && npm run dev` | Dev dependencies (including `vite`) are guaranteed from lockfile and shell sequencing keeps startup deterministic. |
| Settings parse in [`backend/app/config.py`](../backend/app/config.py) | `BaseSettings` default extra handling caused `.env` unknown keys to raise validation error | `SettingsConfigDict(..., extra="ignore")` | Only unknown env keys are ignored; declared fields keep type validation and defaults unchanged. |

### Integration Results — DOCKER-HOTFIX-001

**Verdict: ✅ PASS**
**Date:** 2026-04-21T00:17 UTC+7
**Tier:** Tier 1 (compose runtime + HTTP reachability)

| Check | Result | Evidence |
|-------|--------|----------|
| Compose retest | ✅ PASS | `docker compose up --build` started both containers; frontend log shows `VITE v5.4.21 ready` |
| Backend container status | ✅ PASS | `docker compose ps` => `ntech-backend ... Up ... 0.0.0.0:8000->8000/tcp` |
| Frontend container status | ✅ PASS | `docker compose ps` => `ntech-frontend ... Up ... 0.0.0.0:5173->5173/tcp` |
| Backend HTTP reachability | ✅ PASS | `curl http://localhost:8000` => `{"message":"GearShop API is running!"...}`; backend log `GET / ... 200 OK` |
| Frontend HTTP reachability | ✅ PASS | `curl -I http://localhost:5173` => `HTTP/1.1 200 OK`; `curl http://localhost:5173` returned Vite HTML shell |

### CHECKPOINT — 2026-04-21T00:17 UTC+7
- **DOING:** Đóng pipeline DOCKER-HOTFIX-001
- **DONE:** Compose retest PASS, backend/frontend đều chạy và reachable tại `localhost:8000` + `localhost:5173`
- **LEFT:** None cho integration hotfix này
- **NEXT:** Signal `integration-verified` → Vision Parser (vì có thay đổi FE runtime path)
- **BLOCKERS:** None

---

### Pipeline: DOC-BEGINNER-001 — Simplify Thesis Content for Non-Technical Readers
**Status:** ✅ DONE
**Started:** 2026-04-20

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| PM Init | PM | ✅ DONE | Captured user request to make content detailed and beginner-friendly |
| BA Simplify | BA | ✅ DONE | Added beginner-friendly content in section **BA Specs — DOC-BEGINNER-001** |
| Doc Update | Code | ✅ DONE | Generated [`Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong_Ban_De_Hieu.docx`](../Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong_Ban_De_Hieu.docx) |

### Requirements
- Sửa nội dung file Word theo hướng chi tiết, dễ hiểu cho người chưa biết code
- Giải thích rõ các khái niệm công nghệ trong ngữ cảnh website thương mại điện tử
- Giữ cấu trúc 4 chương, xuất file `.docx` phiên bản mới

### CHECKPOINT — 2026-04-21T00:03 UTC+7
- **DOING:** Đóng pipeline DOC-BEGINNER-001 và bàn giao bản dễ hiểu
- **DONE:** BA viết lại nội dung chi tiết cho người chưa biết code, Code tạo [`Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong_Ban_De_Hieu.docx`](../Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong_Ban_De_Hieu.docx), xác nhận file tồn tại
- **LEFT:** User rà soát và chỉnh câu chữ theo phong cách cá nhân/GVHD
- **NEXT:** Dùng bản "Bản Dễ Hiểu" làm bản chính để nộp/chỉnh sửa tiếp
- **BLOCKERS:** None

---

### Pipeline: DOC-REVISION-001 — Align Thesis Topic to “Xây dựng website thương mại điện tử”
**Status:** ✅ DONE
**Started:** 2026-04-20

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| PM Init | PM | ✅ DONE | Captured user request to revise wording/topic focus |
| BA Rewrite | BA | ✅ DONE | Rewrote thesis narrative in **BA Specs — DOC-REVISION-001** for e-commerce topic |
| Doc Update | Code | ✅ DONE | Generated [`Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong.docx`](../Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong.docx) |

### Requirements
- Sửa nội dung đồ án theo đúng đề tài: **Xây dựng website thương mại điện tử**
- Giữ cấu trúc 4 chương
- Xuất file Word phiên bản mới, không ghi đè bản trước

### CHECKPOINT — 2026-04-20T23:49 UTC+7
- **DOING:** Đóng pipeline DOC-REVISION-001 và bàn giao bản Word đã chỉnh
- **DONE:** BA viết lại nội dung theo đề tài “Xây dựng website thương mại điện tử”, Code điền nội dung và tạo [`Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong.docx`](../Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong.docx)
- **LEFT:** User rà soát học thuật cuối cùng theo yêu cầu GVHD
- **NEXT:** Dùng file bản mới làm bản nộp/chỉnh sửa tiếp
- **BLOCKERS:** None

---

### Pipeline: DOC-CONTENT-001 — Inject Project Content into Thesis Word (4 Chapters)
**Status:** ✅ DONE
**Started:** 2026-04-20

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| PM Init | PM | ✅ DONE | Captured user intent: fill thesis with content from current project |
| BA Draft | BA | ✅ DONE | Added complete thesis draft in section **BA Specs — DOC-CONTENT-001** |
| Doc Fill | Code | ✅ DONE | Generated [`Do_An_Tot_Nghiep_NTech_4_Chuong.docx`](../Do_An_Tot_Nghiep_NTech_4_Chuong.docx) from [`Mau_Do_An_Tot_Nghiep_4_Chuong.docx`](../Mau_Do_An_Tot_Nghiep_4_Chuong.docx) |

### Requirements
- Điền nội dung đồ án của project hiện tại vào file Word mẫu
- Giữ cấu trúc 4 chương
- Xuất bản Word hoàn chỉnh `.docx` trong thư mục gốc project

### CHECKPOINT — 2026-04-20T23:30 UTC+7
- **DOING:** Đóng pipeline DOC-CONTENT-001 và bàn giao file hoàn chỉnh
- **DONE:** Soạn nội dung 4 chương theo project NTech (BA), điền vào Word và tạo [`Do_An_Tot_Nghiep_NTech_4_Chuong.docx`](../Do_An_Tot_Nghiep_NTech_4_Chuong.docx)
- **LEFT:** User rà soát/chỉnh sửa học thuật cuối cùng theo yêu cầu GVHD
- **NEXT:** Sử dụng file đã điền nội dung làm bản chính để hoàn thiện đồ án
- **BLOCKERS:** None

---

### Pipeline: DOC-TEMPLATE-001 — Word Thesis Template (4 Chapters)
**Status:** ✅ DONE
**Started:** 2026-04-20

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| PM Init | PM | ✅ DONE | Parsed source document [`Nguyễn Ngọc Hải_ĐATN.docx`](../Nguyễn%20Ngọc%20Hải_ĐATN.docx), confirmed 4-chapter structure |
| Template Build | Code | ✅ DONE | Created [`Mau_Do_An_Tot_Nghiep_4_Chuong.docx`](../Mau_Do_An_Tot_Nghiep_4_Chuong.docx) from source structure |

### Requirements
- Tạo bản Word mới dựa trên [`Nguyễn Ngọc Hải_ĐATN.docx`](../Nguyễn%20Ngọc%20Hải_ĐATN.docx)
- Giữ cấu trúc 4 chương để viết đồ án
- Xuất file `.docx` mới trong thư mục gốc project

### CHECKPOINT — 2026-04-20T23:12 UTC+7
- **DOING:** Đóng pipeline DOC-TEMPLATE-001 và bàn giao file cho user
- **DONE:** Parse [`Nguyễn Ngọc Hải_ĐATN.docx`](../Nguyễn%20Ngọc%20Hải_ĐATN.docx), tạo file mẫu [`Mau_Do_An_Tot_Nghiep_4_Chuong.docx`](../Mau_Do_An_Tot_Nghiep_4_Chuong.docx), xác nhận file tồn tại workspace
- **LEFT:** User điền nội dung đề tài theo cấu trúc mẫu
- **NEXT:** Sử dụng trực tiếp file mẫu để viết đồ án 4 chương
- **BLOCKERS:** None

---

### Pipeline: DOCKERIZE-001 — Docker Compose Setup & Run
**Status:** ❌ FAIL (environment blocker)
**Started:** 2026-04-20

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| PM Init | PM | ✅ DONE | Scoped dockerization request, collected runtime context |
| BE/FE Containerization | BE Dev | ✅ DONE | Added [`backend/Dockerfile`](../backend/Dockerfile) and [`docker-compose.yml`](../docker-compose.yml) |
| Integration Run | Integration | ❌ FAIL | Docker daemon unavailable on host, cannot start compose stack |

### Requirements
- Tạo [`docker-compose.yml`](../docker-compose.yml) để chạy full stack
- Build backend FastAPI service từ [`backend/`](../backend)
- Build frontend Vite service từ [`frontend/`](../frontend)
- Chạy được bằng lệnh `docker compose up --build`

### API-CONTRACT — DOCKERIZE-001

| Service | Build Source | Runtime Command | Ports | Volumes | Env/Config |
|---------|--------------|-----------------|-------|---------|------------|
| `backend` | `backend/Dockerfile` | `uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload` | `8000:8000` | `./backend:/app`, `./backend/uploads:/app/uploads`, `./.env:/app/.env:ro` | `DATABASE_URL=sqlite:///./shop.db`, `FRONTEND_URL=http://localhost:5173`, `PYTHONIOENCODING=utf-8` |
| `frontend` | `node:20-alpine` (no dedicated Dockerfile) | `npm install && npm run dev -- --host 0.0.0.0 --port 5173` | `5173:5173` | `./frontend:/app`, `frontend_node_modules:/app/node_modules` | In-container bridge maps `localhost:8000` to `backend:8000` to satisfy Vite proxy config |

**Compose run command:** `docker compose up --build`

### Integration Results — DOCKERIZE-001

**Verdict: ❌ FAIL**
**Date:** 2026-04-20T22:02 UTC+7
**Tier:** Tier 1 (compose runtime + HTTP reachability)

| Check | Result | Evidence |
|-------|--------|----------|
| Docker Compose invocation | ❌ FAIL | `docker compose up --build` returned: `open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.` |
| Docker daemon connectivity | ❌ FAIL | `docker info` client available, server unavailable: `failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine` |
| Backend reachability (`http://localhost:8000`) | ❌ FAIL | `curl -I http://localhost:8000` -> `curl: (7) Failed to connect to localhost port 8000` |
| Frontend reachability (`http://localhost:5173`) | ❌ NOT RUNNABLE | Blocked because compose stack never started |

**Root cause:** Docker Desktop Linux engine/daemon is not running on the host, so compose cannot create containers.

**Minimal fix recommendation:**
1. Start Docker Desktop and wait until engine status is Running.
2. Re-run `docker compose up --build` from project root.
3. Re-check `http://localhost:8000` and `http://localhost:5173`.

### CHECKPOINT — 2026-04-20T22:04 UTC+7
- **DOING:** Đóng pipeline DOCKERIZE-001 và báo cáo user
- **DONE:** Tạo [`docker-compose.yml`](../docker-compose.yml), tạo [`backend/Dockerfile`](../backend/Dockerfile), chạy Integration `docker compose up --build`, ghi nhận evidence lỗi daemon
- **LEFT:** User bật Docker Desktop engine và chạy lại compose
- **NEXT:** Re-run `docker compose up --build` sau khi Docker engine Running
- **BLOCKERS:** Docker daemon unavailable (`dockerDesktopLinuxEngine` pipe not found)

---

### Pipeline: CSV-EXPORT-001 — Dashboard Revenue CSV Export
**Status:** IN PROGRESS
**Started:** 2026-04-16

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| FE Dev | FE Dev | ⏳ IN PROGRESS | Pure FE, no new BE endpoints |
| Integration | Integration | ⏳ PENDING | |

### Requirements
- Admin Dashboard có nút "Xuất CSV" bên cạnh tiêu đề "Doanh thu theo tháng"
- Xuất 3 sheets/sections ra 1 file CSV: doanh thu theo tháng, top sản phẩm, trạng thái đơn hàng
- Không cần thêm endpoint BE — dùng data đã có từ `adminApi.stats()`
- File tên: `NTech_Revenue_YYYY-MM-DD.csv`

---


### Pipeline: REBRAND-001 — Rebrand GearShop → NTech + Blue Theme
**Status:** ✅ DONE
**Started:** 2026-04-04

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| FE Dev | FE Dev | ✅ DONE | 24 files updated; build passed (0 errors) |

**Changes:** `tailwind.config.js` primary palette red→blue (`#6B8FC4`), `index.css` components, `index.html` title, all brand name occurrences GearShop→NTech.

---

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

---

## Pipeline: WALLET-APPROVAL-001 — Wallet Deposit with Admin Approval
**Status:** ✅ DONE
**Started:** 2026-04-16
**Completed:** 2026-04-16

| Step | Agent | Status | Notes |
|------|-------|--------|-------|
| BA Spec | BA | ✅ DONE | Full spec in docs/research.md |
| BE Dev | BE Dev | ✅ DONE | models, schemas, 5 endpoints, topup disabled — verified OK |
| FE Dev | FE Dev | ✅ DONE | WalletPage.tsx, AdminWallet.tsx, depositApi, types |
| Integration | Integration | ✅ DONE | All checks PASS — see results below |
| QC | QC | ✅ DONE | QC PASS — 17/18 AC clean, 5 minor issues (no blockers). See docs/audit.md |
| Reviewer | Reviewer | ✅ DONE | **APPROVED** — see verdict below |

### Requirements
- User điền số tiền → gửi yêu cầu nạp tiền (tạo `DepositRequest` với status=pending)
- Admin nhận thông báo (notification) về yêu cầu nạp tiền mới
- Admin vào trang quản lý ví → xem danh sách pending requests → Approve/Reject
- Khi Approve: cộng tiền vào wallet_balance user + tạo Transaction + gửi notification cho user
- Khi Reject: chỉ update status + gửi notification cho user
- Không cộng tiền tự động — PHẢI có admin approve

### CHECKPOINT — 2026-04-16T20:19 UTC+7
- **DOING:** BA spec
- **DONE:** Codebase audit (models.py, wallet.py, schemas.py, WalletPage.tsx, api.ts, main.py)
- **LEFT:** BA→BE→FE→Integration→QC→Reviewer
- **NEXT:** BA produces spec+contract
- **BLOCKERS:** None

---

### Integration Results — WALLET-APPROVAL-001

**Verdict: ✅ INTEGRATION PASS**
**Date:** 2026-04-16T17:41 UTC+7
**Tier:** Tier 1 (server start + endpoint tests + FE build)

| Check | Result | Notes |
|-------|--------|-------|
| DB table `deposit_requests` exists | ✅ PASS | Created in `backend/shop.db` on server start |
| All 5 new routes in OpenAPI | ✅ PASS | `/api/wallet/deposit`, `/api/wallet/admin/deposits`, approve, reject, topup |
| `POST /api/wallet/topup` returns 410 | ✅ PASS | Deprecated endpoint correctly disabled |
| User login + get token | ✅ PASS | email/password auth works |
| `POST /api/wallet/deposit` → 201 + status=pending | ✅ PASS | DepositRequest created |
| `GET /api/wallet/deposit` lists pending item | ✅ PASS | Pagination + filter works |
| Duplicate pending → 409 | ✅ PASS | Only 1 pending per user enforced |
| Admin list `GET /api/wallet/admin/deposits` → items with user obj | ✅ PASS | DepositRequestWithUser serialized correctly |
| Admin approve → 200, status=approved, tx_id set, balance credited | ✅ PASS | Atomic: wallet+transaction+status committed |
| Double approve → 409 | ✅ PASS | Idempotency guard works |
| User notification after approval | ✅ PASS | `/wallet` link notification created |
| Admin notification for new request | ✅ PASS | `/admin/wallet` link notification created |
| Admin reject → 200, status=rejected, balance unchanged | ✅ PASS | No wallet mutation on reject |
| `POST /api/wallet/deposit` without token → 403 | ✅ PASS | Endpoint protected (FastAPI HTTPBearer returns 403 for missing header — by design) |
| `GET /api/wallet/admin/deposits` with user token → 403 | ✅ PASS | Admin-only enforced |
| Amount < 10000 → 422 | ✅ PASS | Input validation works |
| `npm run build` | ✅ PASS | 0 TS errors, 0 build errors |
| `GET /wallet` (FE dev server) | ✅ PASS | 200 OK |
| `GET /admin/wallet` (FE dev server) | ✅ PASS | 200 OK |

**Notes:**
- `deposit_requests` table auto-created by `create_all` on server startup (SQLite relative path `./shop.db` resolves to `backend/shop.db`)
- FE `depositApi` in [`frontend/src/lib/api.ts`](frontend/src/lib/api.ts) maps all 5 endpoints correctly
- Types [`DepositRequest`](frontend/src/types/index.ts), `DepositRequestWithUser`, `DepositRequestStatus` all defined
- [`/wallet`](frontend/src/pages/user/WalletPage.tsx) and [`/admin/wallet`](frontend/src/pages/admin/AdminWallet.tsx) routes registered in [`App.tsx`](frontend/src/App.tsx)

---

### Reviewer Verdict — WALLET-APPROVAL-001

**Reviewer:** Reviewer Agent
**Date:** 2026-04-16T17:49 UTC+7
**Decision:** ✅ APPROVED

#### Architecture Fitness (ARCH-01..06)

| Dimension | Assessment |
|-----------|-----------|
| Pattern fit | `DepositRequest` model is a clean additive extension: FK→`users`, FK→`transactions`, no circular deps, consistent with existing wallet/order patterns |
| Atomicity (C-05) | **Verified.** [`wallet.py:208-244`](backend/app/routers/wallet.py) — single `db.commit()` covers all four mutations; `db.flush()` correctly stages `transaction.id` before commit |
| Security | Auth guards on all endpoints verified; user isolation via `filter(user_id == current_user.id)`; no sensitive fields in response schemas |
| Idempotency | Double-approve/reject guarded with 409; one-pending-per-user enforced with 409 |
| Error handling | All paths covered: 404, 409, 422, 403 — no missing branches |
| Schema integrity | `DepositRequestOut` / `DepositRequestWithUser` correctly exclude sensitive fields; Pydantic validator on `amount` enforces 10k–100M bounds |

#### Tech Debt Accepted (non-blocking)

| # | File | Issue | Disposition |
|---|------|-------|-------------|
| I-01 | [`AdminWallet.tsx:11-13`](frontend/src/pages/admin/AdminWallet.tsx) | STATUS_LABEL uses ASCII transliteration instead of Vietnamese UTF-8 diacritics | **Tech debt** — admin-internal UI only; fix in next patch |
| I-02 | [`AdminWallet.tsx:68-71`](frontend/src/pages/admin/AdminWallet.tsx) | FE enforces `admin_note` required on reject; spec says optional | **Accept** — safer UX, no functional regression |
| I-03 | [`types/index.ts:188-198`](frontend/src/types/index.ts) | `DepositRequest` missing `updated_at` field vs backend schema | **Tech debt** — not rendered; add in next patch |
| I-04 | [`wallet.py:227,268`](backend/app/routers/wallet.py) | `datetime.utcnow()` deprecated in Python 3.12+ | **Tech debt** — replace with `datetime.now(timezone.utc)` when upgrading Python |
| I-05 | [`models.py:274-275`](backend/app/models.py) | `note`/`admin_note` use `Column(String)` instead of `Column(Text)` | **Tech debt** — functionally identical on SQLite |

#### Known Gap (not a blocker)

- [`models.py:280`](backend/app/models.py) — `updated_at` has `onupdate=func.now()` but no `server_default`, so new rows have `NULL` for `updated_at` until first update. Spec SQL shows `DEFAULT (CURRENT_TIMESTAMP)`. Low risk for current usage; address alongside I-03 in next patch.

#### Signal

> **`reviewer-approved → deliver`**

---

## BA Specs — DOC-CONTENT-001

### Contract

**Goal:** Soạn nội dung đồ án tốt nghiệp 4 chương (tiếng Việt) cho hệ thống web thương mại điện tử NTech để chèn vào file mẫu Word 4 chương.

**Constraints:**
- Bám sát hiện trạng hệ thống NTech trong tài liệu dự án.
- Không dùng nội dung ngoài phạm vi (đặc biệt không dùng chủ đề nhận diện khuôn mặt).
- Không bịa số liệu; chỉ nêu định lượng khi có bằng chứng Integration/QC.

**Output:** Nội dung có cấu trúc: Mở đầu, Chương 1–4, Kết luận, Tài liệu tham khảo.

**Failure:** Sai phạm vi hệ thống, sai stack công nghệ, hoặc đưa số liệu không có chứng cứ.

---

# MỞ ĐẦU

## 1. Lý do chọn đề tài
Thương mại điện tử là kênh kinh doanh trọng yếu trong bối cảnh chuyển đổi số, đặc biệt với ngành hàng công nghệ có tốc độ cập nhật sản phẩm cao. Một hệ thống e-commerce hiệu quả cần không chỉ bán hàng mà còn quản trị dữ liệu, hỗ trợ khách hàng và kiểm soát các nghiệp vụ tài chính nội bộ. Từ nhu cầu đó, đề tài xây dựng hệ thống web thương mại điện tử NTech được thực hiện nhằm hiện thực hóa một nền tảng bán hàng trực tuyến đầy đủ chức năng, có khả năng mở rộng và kiểm chứng chất lượng theo quy trình.

## 2. Mục tiêu nghiên cứu
- Phân tích yêu cầu nghiệp vụ hệ thống bán sản phẩm công nghệ trực tuyến.
- Thiết kế kiến trúc web theo mô hình frontend/backend tách lớp.
- Xây dựng hệ thống có các phân hệ người dùng, quản trị, hỗ trợ và thông báo.
- Đánh giá tính đúng đắn nghiệp vụ qua kết quả tích hợp và kiểm thử chất lượng.

## 3. Đối tượng và phạm vi nghiên cứu
- **Đối tượng:** Hệ thống NTech gồm auth, products, orders, wallet approval flow, coupons, wishlist, notifications, banners, chatbot rule-based, support chat realtime.
- **Phạm vi công nghệ:** Backend FastAPI + SQLite; Frontend React + TypeScript + Vite + Tailwind CSS.
- **Giới hạn:** Chưa mở rộng đến thanh toán cổng bên thứ ba hay triển khai production đa cụm.

## 4. Phương pháp thực hiện
- Phân tích yêu cầu theo vai trò user/admin.
- Thiết kế API contract theo nhóm nghiệp vụ.
- Triển khai theo pipeline và đánh giá qua Integration → QC → Reviewer.

## 5. Cấu trúc báo cáo
Báo cáo gồm Mở đầu, 4 chương, Kết luận, Tài liệu tham khảo.

---

# CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI

## 1.1. Bài toán
NTech giải quyết bài toán xây dựng hệ thống bán hàng trực tuyến cho sản phẩm công nghệ với vòng đời đầy đủ: quản lý sản phẩm, đặt hàng, theo dõi giao dịch, chăm sóc khách hàng và quản trị vận hành.

## 1.2. Định hướng giải pháp
- Kiến trúc client-server tách frontend/backend.
- Phân quyền vai trò rõ ràng (user/admin).
- Mở rộng theo pipeline tính năng độc lập để giảm rủi ro tích hợp.

## 1.3. Chức năng chính
### 1.3.1. Người dùng
Đăng ký/đăng nhập, xem sản phẩm, đặt hàng, theo dõi đơn, wishlist, dùng coupon, nhận thông báo, gửi yêu cầu nạp ví.

### 1.3.2. Quản trị
Quản lý sản phẩm, đơn hàng, người dùng, banner, coupon, quản lý yêu cầu nạp ví, theo dõi chat hỗ trợ.

### 1.3.3. Tương tác hỗ trợ
- Chatbot rule-based cho câu hỏi nhanh.
- Kênh hỗ trợ realtime user-admin qua WebSocket, có lưu lịch sử hội thoại.

## 1.4. Ý nghĩa đề tài
Đề tài có giá trị thực tiễn do bám sát bài toán vận hành e-commerce thật; đồng thời có giá trị học thuật vì thể hiện quy trình phân tích, thiết kế, triển khai và kiểm thử theo chuẩn dự án phần mềm.

---

# CHƯƠNG 2: CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ SỬ DỤNG

## 2.1. Cơ sở lý thuyết
### 2.1.1. Kiến trúc client-server
Client chịu trách nhiệm UI/UX; server xử lý nghiệp vụ và truy cập dữ liệu, giúp dễ bảo trì và mở rộng.

### 2.1.2. RESTful API
NTech chuẩn hóa endpoint theo router nghiệp vụ: auth, products, orders, wallet, chat, admin, reviews, wishlist, coupons, notifications, banners, support.

### 2.1.3. JWT Authentication & RBAC
JWT dùng để xác thực; RBAC đảm bảo endpoint nhạy cảm chỉ admin mới thao tác (đặc biệt nhóm ví và quản trị).

### 2.1.4. WebSocket realtime
WebSocket hỗ trợ trao đổi tức thời cho support chat, giảm độ trễ so với polling.

## 2.2. Công nghệ sử dụng
- **Backend:** FastAPI, SQLAlchemy, SQLite.
- **Frontend:** React, TypeScript, Vite, Tailwind CSS.
- **Vận hành/phát triển:** OpenAPI, docker-compose (đã cấu hình; môi trường test có blocker daemon).

## 2.3. Lý do chọn công nghệ
Stack phù hợp quy mô đồ án: tốc độ phát triển nhanh, dễ học, dễ kiểm thử, triển khai cục bộ thuận lợi nhưng vẫn đáp ứng đầy đủ nghiệp vụ web e-commerce.

## 2.4. Kết luận chương
Nền tảng lý thuyết và công nghệ đã đáp ứng yêu cầu xây dựng hệ thống NTech theo hướng thực tế và có khả năng mở rộng.

---

# CHƯƠNG 3: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 3.1. Yêu cầu chức năng
1. Quản lý người dùng và xác thực.
2. Quản lý sản phẩm, danh mục, đơn hàng.
3. Quản lý ví theo cơ chế yêu cầu nạp có phê duyệt.
4. Quản lý tương tác người dùng: review, wishlist, notifications.
5. Hỗ trợ khách hàng: chatbot + support chat realtime.

## 3.2. Yêu cầu phi chức năng
- Bảo mật truy cập theo token và vai trò.
- Tính nhất quán dữ liệu trong nghiệp vụ tài chính.
- Giao diện dễ sử dụng cho user/admin.

## 3.3. Tác nhân và ca sử dụng
- **Khách:** truy cập sản phẩm công khai.
- **User:** mua hàng, theo dõi đơn, gửi yêu cầu nạp, chat hỗ trợ.
- **Admin:** quản trị dữ liệu, xử lý yêu cầu ví, phản hồi hỗ trợ.

## 3.4. Thiết kế kiến trúc
- **Frontend** gọi API và render trạng thái.
- **Backend** xử lý logic, auth, phân quyền, realtime.
- **Database** lưu thực thể nghiệp vụ.

Luồng chính: Frontend request → Backend xác thực/xử lý → DB commit → Response JSON; với chat hỗ trợ dùng thêm kênh WebSocket.

## 3.5. Thiết kế dữ liệu mức logic
Các bảng chính: users, categories, products, orders, order_items, transactions, reviews, wishlists, coupons, notifications, banners, support_conversations, support_messages, deposit_requests.

Mối liên hệ nổi bật:
- users 1-n orders/transactions/notifications/deposit_requests.
- support_conversations 1-n support_messages.
- deposit_requests liên kết user và transaction khi duyệt thành công.

## 3.6. Thiết kế API tiêu biểu
### 3.6.1. Wallet approval (v1.2)
- `POST /api/wallet/deposit`
- `GET /api/wallet/deposit`
- `GET /api/wallet/admin/deposits`
- `POST /api/wallet/admin/deposits/{id}/approve`
- `POST /api/wallet/admin/deposits/{id}/reject`
- `POST /api/wallet/topup` trả `410 Gone` (đã vô hiệu hóa nạp trực tiếp).

### 3.6.2. Support chat realtime (v1.1)
- REST: conversations, messages, mark-read, close conversation.
- WS endpoint: `ws://host/ws/support?token=<JWT>`.

## 3.7. Kết luận chương
Thiết kế hệ thống đảm bảo tách lớp rõ ràng, đầy đủ nghiệp vụ e-commerce, và có nền tảng tốt cho tích hợp tính năng theo từng giai đoạn.

---

# CHƯƠNG 4: TRIỂN KHAI, KIỂM THỬ VÀ ĐÁNH GIÁ

## 4.1. Triển khai
- Backend triển khai theo router nghiệp vụ, schema và model đồng bộ.
- Frontend triển khai theo pages/components cho user và admin.
- Tính năng WALLET-APPROVAL đã triển khai đầy đủ BE+FE và được nghiệm thu.

## 4.2. Kiểm thử và kết quả có bằng chứng
### 4.2.1. Kết quả Integration — WALLET-APPROVAL-001
Theo biên bản tích hợp:
- **PASS 19/19 checks** ở tầng Tier 1.
- Route mới xuất hiện đầy đủ trong OpenAPI.
- Luồng nạp ví: tạo yêu cầu `201`, chống trùng pending `409`, duyệt thành công cập nhật số dư + transaction, từ chối không đổi số dư.
- Bảo vệ quyền truy cập hoạt động đúng (`403` khi token/role không hợp lệ).
- Build frontend thành công `0` lỗi TypeScript/build.

### 4.2.2. Kết quả QC — WALLET-APPROVAL-001
- **QC PASS** với tổng hợp **17 PASS / 1 MINOR / 0 FAIL** theo AC; không có lỗi blocking/security.
- 5 issue mức minor chủ yếu là tech-debt/cosmetic (ví dụ nhãn tiếng Việt không dấu ở một số vị trí admin, khác biệt nhỏ về tính tùy chọn ghi chú, cập nhật kiểu dữ liệu/time API).

### 4.2.3. Reviewer verdict
- Trạng thái: **APPROVED**.
- Nhận định chính: phù hợp kiến trúc, bảo toàn tính nguyên tử nghiệp vụ duyệt ví, bảo mật và idempotency đạt yêu cầu.

## 4.3. Đánh giá tổng thể
### 4.3.1. Điểm đạt được
- Hệ thống bao phủ hầu hết chức năng quan trọng của e-commerce.
- Quy trình chất lượng nhiều tầng giúp giảm rủi ro khi mở rộng tính năng.
- Luồng ví có kiểm duyệt giúp tăng kiểm soát nghiệp vụ tài chính nội bộ.

### 4.3.2. Hạn chế
- Một số pipeline (ví dụ live chat toàn chuỗi FE/Integration/QC/Reviewer) còn ở trạng thái đang tiến hành theo task board.
- Docker compose có cấu hình nhưng lần chạy tích hợp gần nhất bị chặn bởi môi trường host chưa bật daemon.

### 4.3.3. Hướng phát triển
- Hoàn tất chuỗi kiểm định cuối cho live chat realtime.
- Xử lý các mục tech-debt minor đã ghi nhận trong audit.
- Mở rộng báo cáo quản trị, quan trắc vận hành và tối ưu hiệu năng khi dữ liệu tăng.

## 4.4. Kết luận chương
Kết quả triển khai và kiểm thử cho thấy NTech đạt mức hoàn thiện tốt ở các luồng cốt lõi, đặc biệt với wallet approval đã có bằng chứng tích hợp, QC và reviewer rõ ràng.

---

# KẾT LUẬN

Đồ án đã xây dựng được hệ thống web thương mại điện tử NTech theo mô hình full-stack, đáp ứng các nghiệp vụ chính của một nền tảng bán sản phẩm công nghệ: quản lý người dùng, sản phẩm, đơn hàng, tương tác và hỗ trợ. Về mặt chất lượng, tính năng WALLET-APPROVAL đã được xác nhận qua Integration PASS, QC PASS và Reviewer APPROVED, thể hiện tính đúng đắn về nghiệp vụ, bảo mật phân quyền và nhất quán dữ liệu. Các hạn chế còn lại chủ yếu ở mức hoàn thiện thêm (minor/tech-debt) và điều kiện môi trường triển khai. Kết quả này khẳng định hướng thiết kế và công nghệ lựa chọn là phù hợp cho mục tiêu đồ án tốt nghiệp.

---

# TÀI LIỆU THAM KHẢO

[1] FastAPI Documentation, “FastAPI”, https://fastapi.tiangolo.com/ (truy cập gần nhất: 2026).

[2] SQLAlchemy Documentation, “SQLAlchemy 2.0 Documentation”, https://docs.sqlalchemy.org/ (truy cập gần nhất: 2026).

[3] React Documentation, “React”, https://react.dev/ (truy cập gần nhất: 2026).

[4] TypeScript Documentation, “TypeScript Handbook”, https://www.typescriptlang.org/docs/ (truy cập gần nhất: 2026).

[5] Vite Documentation, “Vite Guide”, https://vitejs.dev/guide/ (truy cập gần nhất: 2026).

[6] Tailwind CSS Documentation, “Tailwind CSS”, https://tailwindcss.com/docs (truy cập gần nhất: 2026).

[7] RFC 7519, “JSON Web Token (JWT)”, https://www.rfc-editor.org/rfc/rfc7519.

[8] Tài liệu nội bộ dự án NTech: [`docs/codemap.md`](docs/codemap.md), [`docs/project.md`](docs/project.md), [`docs/audit.md`](docs/audit.md).

---

## BA Specs — DOC-REVISION-001

### Classification
**Type:** IMPROVEMENT (chuẩn hóa học thuật theo đúng đề tài “Xây dựng website thương mại điện tử”, không thay đổi source code).

### Contract
**Goal:** Viết lại trọn bộ nội dung đồ án theo đúng domain TMĐT của project NTech, giữ cấu trúc 4 chương và văn phong đồ án tốt nghiệp.

**Constraints:**
- Chỉ dùng dữ kiện có chứng cứ trong [`docs/codemap.md`](docs/codemap.md), [`docs/project.md`](docs/project.md), [`docs/audit.md`](docs/audit.md).
- Không bịa benchmark/metric ngoài pipeline đã ghi nhận.
- Chỉ khẳng định Integration PASS / QC PASS / Reviewer APPROVED cho pipeline WALLET-APPROVAL-001.
- Pipeline khác phải nêu đúng trạng thái hiện hành.

**Output:** Nội dung đầy đủ: Mở đầu, Chương 1–4, Kết luận, Tài liệu tham khảo.

**Failure:** Lệch đề tài TMĐT, mâu thuẫn hiện trạng codebase, hoặc dùng số liệu không có bằng chứng.

### API Contract (Documentation Scope)
- Không phát sinh API mới.
- Tài liệu chỉ mô tả đúng các nhóm API hiện hữu: xác thực, sản phẩm, đơn hàng, ví phê duyệt, khuyến mãi, wishlist, thông báo, chat hỗ trợ, dashboard quản trị.

### BE/FE Tasks (Doc)
- BE-doc: phản ánh đúng backend FastAPI + SQLite và router theo [`backend/app/routers/`](../backend/app/routers).
- FE-doc: phản ánh đúng frontend React + TypeScript với các trang user/admin theo [`frontend/src/pages/`](../frontend/src/pages).
- Pipeline-doc: ghi đúng trạng thái WALLET-APPROVAL-001 (PASS/PASS/APPROVED), LIVE-CHAT-001 (IN PROGRESS), CSV-EXPORT-001 (IN PROGRESS), DOCKERIZE-001 (FAIL do daemon).

### Acceptance Criteria
- AC-01: Đủ các phần Mở đầu, Chương 1–4, Kết luận, Tài liệu tham khảo.
- AC-02: Bám đúng domain “xây dựng website thương mại điện tử”.
- AC-03: Nhấn mạnh đúng nghiệp vụ: user/admin/sản phẩm/đơn hàng/ví/khuyến mãi/wishlist/thông báo/chat/dashboard.
- AC-04: Không có số liệu không chứng cứ.
- AC-05: Kết quả kiểm định trích đúng WALLET-APPROVAL-001.

# MỞ ĐẦU

## 1. Lý do chọn đề tài
Thương mại điện tử là mô hình kinh doanh trọng tâm trong chuyển đổi số, đặc biệt với ngành hàng công nghệ có tốc độ thay đổi sản phẩm nhanh và yêu cầu hỗ trợ khách hàng liên tục. Vì vậy, đề tài “Xây dựng website thương mại điện tử” được lựa chọn để hiện thực hóa một hệ thống bán hàng trực tuyến đầy đủ, bao gồm cả nghiệp vụ khách hàng và vận hành quản trị.

## 2. Mục tiêu nghiên cứu
- Xây dựng website TMĐT NTech theo kiến trúc full-stack, phân tách frontend/backend.
- Hoàn thiện các phân hệ cốt lõi: quản lý người dùng, sản phẩm, đơn hàng, ví, khuyến mãi, wishlist, thông báo, chat hỗ trợ, dashboard quản trị.
- Đảm bảo phân quyền user/admin và tính nhất quán dữ liệu cho các nghiệp vụ tài chính.
- Đánh giá dự án bằng bằng chứng pipeline kỹ thuật của repo.

## 3. Đối tượng và phạm vi
- **Đối tượng:** hệ thống web TMĐT NTech trong repo hiện tại.
- **Phạm vi nghiệp vụ:** tài khoản, sản phẩm, đơn hàng, ví có phê duyệt admin, coupon, wishlist, notifications, support chat, admin dashboard.
- **Phạm vi công nghệ:** FastAPI + SQLite (backend), React + TypeScript + Vite + Tailwind CSS (frontend).

## 4. Phương pháp thực hiện
Phân tích codebase và tài liệu dự án, chuẩn hóa theo contract/pipeline, mô tả hệ thống theo 4 chương: tổng quan, lý thuyết-công nghệ, phân tích-thiết kế, triển khai-kiểm thử-đánh giá.

## 5. Bố cục báo cáo
Báo cáo gồm Mở đầu, 4 chương nội dung chính, Kết luận và Tài liệu tham khảo.

# CHƯƠNG 1: TỔNG QUAN VỀ XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ

## 1.1. Bài toán đặt ra
Website TMĐT không chỉ hiển thị sản phẩm mà còn phải xử lý toàn bộ vòng đời giao dịch: duyệt sản phẩm, tạo đơn, quản trị trạng thái đơn hàng, kiểm soát ví và hỗ trợ sau bán hàng.

## 1.2. Mục tiêu hệ thống NTech
NTech hướng đến nền tảng bán sản phẩm công nghệ trực tuyến với hai nhóm vai trò chính:
- **Người dùng:** mua sắm, theo dõi đơn, dùng khuyến mãi, quản lý wishlist/ ví/ thông báo.
- **Quản trị viên:** quản trị dữ liệu vận hành, duyệt yêu cầu nạp ví, theo dõi dashboard và hỗ trợ khách hàng.

## 1.3. Các thành phần nghiệp vụ TMĐT chính
- **Người dùng & xác thực:** đăng ký, đăng nhập, reset mật khẩu, hồ sơ cá nhân.
- **Sản phẩm:** danh mục, chi tiết, tồn kho, đánh giá.
- **Đơn hàng:** tạo đơn, quản lý trạng thái, lịch sử giao dịch.
- **Thanh toán ví:** nạp ví theo cơ chế gửi yêu cầu và admin phê duyệt.
- **Khuyến mãi:** coupon áp dụng khi thanh toán.
- **Wishlist:** lưu sản phẩm yêu thích.
- **Thông báo:** thông báo sự kiện nghiệp vụ cho user/admin.
- **Chat hỗ trợ:** kênh AI rule-based và kênh user-admin realtime.
- **Dashboard quản trị:** thống kê tổng quan cho admin.

## 1.4. Ý nghĩa đề tài
Đề tài có giá trị thực tiễn vì bám sát vận hành TMĐT thực tế; đồng thời có giá trị học thuật nhờ thể hiện quy trình phân tích-thiết kế-triển khai-kiểm định nhiều tầng.

# CHƯƠNG 2: CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ SỬ DỤNG

## 2.1. Cơ sở lý thuyết
- **Kiến trúc client-server:** tách biệt UI và xử lý nghiệp vụ.
- **RESTful API:** chuẩn hóa giao tiếp theo endpoint nghiệp vụ.
- **JWT + RBAC:** xác thực và phân quyền user/admin.
- **CSDL quan hệ:** lưu trữ nhất quán các thực thể TMĐT.
- **WebSocket:** phục vụ hỗ trợ chat thời gian thực.

## 2.2. Công nghệ sử dụng trong NTech
- **Backend:** FastAPI, SQLAlchemy, SQLite.
- **Frontend:** React, TypeScript, Vite, Tailwind CSS.
- **Tích hợp:** OpenAPI cho kiểm thử contract; docker-compose có cấu hình nhưng môi trường chạy gần nhất bị chặn do daemon host.

## 2.3. Lý do chọn công nghệ
Bộ công nghệ phù hợp quy mô đồ án: phát triển nhanh, dễ kiểm thử, dễ bảo trì, đáp ứng đầy đủ module TMĐT từ catalog đến quản trị vận hành.

# CHƯƠNG 3: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ

## 3.1. Phân tích yêu cầu chức năng
### 3.1.1. Khối người dùng
Duyệt sản phẩm, đặt hàng, theo dõi đơn, nạp ví theo yêu cầu, quản lý wishlist, nhận thông báo, chat hỗ trợ.

### 3.1.2. Khối quản trị
Quản lý sản phẩm, đơn hàng, người dùng, coupon, banner; xử lý yêu cầu nạp ví; theo dõi dashboard; quản lý chat hỗ trợ.

## 3.2. Yêu cầu phi chức năng
- Bảo mật truy cập theo token và vai trò.
- Dữ liệu nhất quán trong luồng tài chính.
- Khả năng mở rộng theo module router.

## 3.3. Thiết kế kiến trúc tổng thể
- Frontend gọi API backend qua lớp service.
- Backend xử lý auth, business logic, persistence.
- Database lưu các bảng nghiệp vụ TMĐT.
- Kênh realtime riêng cho support chat qua WebSocket.

## 3.4. Thiết kế dữ liệu nghiệp vụ
Các thực thể chính: `users`, `products`, `orders`, `order_items`, `transactions`, `reviews`, `wishlists`, `coupons`, `notifications`, `banners`, `support_conversations`, `support_messages`, `deposit_requests`.

Quan hệ nổi bật:
- `users` liên kết đơn hàng, giao dịch, thông báo, yêu cầu nạp ví.
- `support_conversations` liên kết nhiều `support_messages`.
- `deposit_requests` liên kết người dùng và giao dịch khi được duyệt.

## 3.5. Thiết kế API theo domain TMĐT
- **Auth:** đăng ký/đăng nhập/quên mật khẩu.
- **Products/Categories:** CRUD và tra cứu sản phẩm.
- **Orders:** tạo đơn, cập nhật trạng thái.
- **Wallet approval:** tạo yêu cầu nạp, admin duyệt/từ chối, topup cũ trả `410 Gone`.
- **Coupons/Wishlist/Notifications/Banners:** đầy đủ endpoint cho user-admin theo quyền.
- **Support chat:** REST hội thoại + WebSocket realtime.

# CHƯƠNG 4: TRIỂN KHAI, KIỂM THỬ VÀ ĐÁNH GIÁ

## 4.1. Triển khai hệ thống
- Backend triển khai theo router nghiệp vụ trong [`backend/app/routers/`](../backend/app/routers).
- Frontend tổ chức theo pages/components cho user/admin trong [`frontend/src/pages/`](../frontend/src/pages) và [`frontend/src/components/`](../frontend/src/components).

## 4.2. Kết quả kiểm thử có chứng cứ
### 4.2.1. WALLET-APPROVAL-001
- **Integration:** ✅ PASS, 19/19 checks.
- **QC:** ✅ PASS, 17 PASS / 1 MINOR / 0 FAIL (5 issue minor non-blocking).
- **Reviewer:** ✅ APPROVED.

Các kết quả này chứng minh luồng ví có phê duyệt hoạt động đúng: tạo yêu cầu nạp, chặn pending trùng, admin duyệt/từ chối, cập nhật số dư và transaction đúng quy tắc phân quyền.

### 4.2.2. Trạng thái pipeline liên quan
- **LIVE-CHAT-001:** IN PROGRESS (chưa hoàn tất toàn chuỗi FE/Integration/QC/Reviewer).
- **CSV-EXPORT-001:** IN PROGRESS.
- **DOCKERIZE-001:** FAIL do docker daemon host chưa chạy.

## 4.3. Đánh giá tổng thể
### 4.3.1. Điểm đạt được
Hệ thống đã bao phủ các domain TMĐT chính và có kiểm định rõ ràng cho luồng ví quan trọng.

### 4.3.2. Hạn chế
Một số pipeline vẫn đang triển khai; còn tồn tại minor tech debt theo audit.

### 4.3.3. Hướng phát triển
Hoàn tất pipeline chat realtime, xử lý tech debt minor, tăng cường năng lực triển khai môi trường container ổn định.

# KẾT LUẬN
Đồ án đã xây dựng được website thương mại điện tử NTech bám sát nghiệp vụ thực tế: người dùng, admin, sản phẩm, đơn hàng, thanh toán ví có phê duyệt, khuyến mãi, wishlist, thông báo, chat hỗ trợ và dashboard quản trị. Kết quả kiểm định có chứng cứ cho WALLET-APPROVAL-001 (Integration PASS, QC PASS, Reviewer APPROVED) cho thấy hệ thống đạt mức hoàn thiện tốt ở luồng nghiệp vụ trọng yếu, đồng thời tạo nền tảng để tiếp tục hoàn thiện các pipeline còn đang in progress.

# TÀI LIỆU THAM KHẢO
[1] FastAPI Documentation, https://fastapi.tiangolo.com/.
[2] SQLAlchemy Documentation, https://docs.sqlalchemy.org/.
[3] React Documentation, https://react.dev/.
[4] TypeScript Documentation, https://www.typescriptlang.org/docs/.
[5] Vite Documentation, https://vitejs.dev/guide/.
[6] Tailwind CSS Documentation, https://tailwindcss.com/docs.
[7] JWT RFC 7519, https://www.rfc-editor.org/rfc/rfc7519.
[8] Tài liệu nội bộ NTech: [`docs/codemap.md`](docs/codemap.md), [`docs/project.md`](docs/project.md), [`docs/audit.md`](docs/audit.md).

---

## BA Specs — DOC-BEGINNER-001

### Classification
**Type:** IMPROVEMENT (viết lại nội dung đồ án theo hướng cực kỳ dễ hiểu cho người chưa biết code, không thay đổi source code ứng dụng).

### Contract
**Goal:** Soạn lại toàn bộ nội dung đồ án NTech theo văn phong học thuật vừa phải nhưng gần gũi, giúp người chưa biết lập trình vẫn hiểu cách một website thương mại điện tử hoạt động từ lúc xem hàng đến lúc quản trị vận hành.

**Constraints:**
- Chỉ dùng bằng chứng từ [`docs/codemap.md`](docs/codemap.md), [`docs/project.md`](docs/project.md), [`docs/audit.md`](docs/audit.md) và cấu trúc mã nguồn hiện có.
- Không bịa số liệu kiểm thử hoặc trạng thái pipeline.
- Giữ khung: Mở đầu, Chương 1-4, Kết luận, Tài liệu tham khảo.
- Mỗi chương có mục/đoạn “Giải thích dễ hiểu” cho người không biết lập trình.

**Output:** Full nội dung có thể dán trực tiếp vào Word, đúng đề tài “xây dựng website thương mại điện tử”, bám project NTech.

**Failure:** Nội dung quá kỹ thuật gây khó hiểu cho người mới, lệch domain TMĐT, hoặc mâu thuẫn với evidence pipeline.

### API Contract (Documentation Scope)
- Không phát sinh API mới.
- Chỉ mô tả API hiện hữu theo codebase: auth, products, orders, wallet approval, coupons, wishlist, notifications, banners, support chat.
- Chỉ nêu kết quả kiểm định có chứng cứ:
  - WALLET-APPROVAL-001: Integration ✅ PASS (19/19), QC ✅ PASS (17 PASS / 1 MINOR / 0 FAIL), Reviewer ✅ APPROVED.
  - LIVE-CHAT-001: IN PROGRESS.
  - CSV-EXPORT-001: IN PROGRESS.
  - DOCKERIZE-001: ❌ FAIL do Docker daemon host chưa chạy.

### BE/FE Tasks (Doc)
- BE-doc: diễn giải dễ hiểu backend FastAPI + SQLite theo [`backend/app/main.py`](../backend/app/main.py), [`backend/app/auth.py`](../backend/app/auth.py), [`backend/app/database.py`](../backend/app/database.py), và các router trong [`backend/app/routers/`](../backend/app/routers).
- FE-doc: diễn giải dễ hiểu frontend React + TypeScript theo các trang trong [`frontend/src/pages/`](../frontend/src/pages) và các thành phần trong [`frontend/src/components/`](../frontend/src/components).
- Pipeline-doc: giữ đúng trạng thái và bằng chứng trong [`docs/project.md`](docs/project.md) và [`docs/audit.md`](docs/audit.md).

### Acceptance Criteria
- AC-01: Đủ các phần Mở đầu, Chương 1-4, Kết luận, Tài liệu tham khảo.
- AC-02: Trong mỗi chương có “Giải thích dễ hiểu”.
- AC-03: Giải thích rõ frontend, backend, API, database, JWT, Docker bằng ngôn ngữ đời thường.
- AC-04: Bám đúng đề tài website thương mại điện tử NTech.
- AC-05: Không bịa số liệu, chỉ dùng evidence có sẵn.

# MỞ ĐẦU

## 1. Lý do chọn đề tài
Mua sắm online đã trở thành một phần quen thuộc trong đời sống. Người dùng mong muốn xem sản phẩm nhanh, đặt hàng thuận tiện, theo dõi đơn rõ ràng và nhận hỗ trợ khi gặp vấn đề. Từ nhu cầu đó, đề tài “Xây dựng website thương mại điện tử” được chọn để giải quyết một bài toán có tính thực tế cao.

Dự án NTech được xây dựng như một mô hình thu nhỏ của sàn bán hàng công nghệ: có khu vực cho khách mua hàng, có khu vực quản trị viên để vận hành, và có các chức năng xử lý nghiệp vụ quan trọng như đơn hàng, ví, khuyến mãi, thông báo và hỗ trợ khách hàng.

## 2. Mục tiêu nghiên cứu
- Xây dựng website thương mại điện tử NTech ở mức hoàn chỉnh cho đồ án tốt nghiệp.
- Tổ chức hệ thống theo mô hình tách lớp để dễ hiểu, dễ mở rộng.
- Đảm bảo các nghiệp vụ chính hoạt động đúng luồng: tài khoản, sản phẩm, đơn hàng, ví có duyệt admin, hỗ trợ khách hàng.
- Trình bày kết quả dựa trên bằng chứng kỹ thuật đã có trong tài liệu nội bộ.

## 3. Đối tượng và phạm vi nghiên cứu
- **Đối tượng:** hệ thống website NTech trong repository hiện tại.
- **Phạm vi nghiệp vụ:** tài khoản, sản phẩm, đơn hàng, ví phê duyệt, khuyến mãi, wishlist, thông báo, chat hỗ trợ, dashboard quản trị.
- **Phạm vi công nghệ:** backend FastAPI + SQLite; frontend React + TypeScript + Vite + Tailwind CSS.

## 4. Phương pháp thực hiện
Nội dung báo cáo được xây dựng theo 4 bước:
1. Đọc và tổng hợp evidence từ tài liệu nội bộ.
2. Đối chiếu với cấu trúc mã nguồn thực tế.
3. Chuẩn hóa theo văn phong đồ án học thuật.
4. Viết lại theo hướng dễ hiểu cho người chưa biết code.

## 5. Bố cục báo cáo
Báo cáo gồm Mở đầu, Chương 1, Chương 2, Chương 3, Chương 4, Kết luận và Tài liệu tham khảo.

---

# CHƯƠNG 1: TỔNG QUAN VỀ WEBSITE THƯƠNG MẠI ĐIỆN TỬ NTECH

## 1.1. Bài toán đặt ra
Một website thương mại điện tử không chỉ là nơi đăng ảnh sản phẩm. Hệ thống còn phải xử lý nhiều công việc liên tục: đăng nhập, tìm kiếm hàng, đặt đơn, cập nhật trạng thái, gửi thông báo và hỗ trợ khiếu nại.

NTech được xây dựng để mô phỏng đầy đủ chuỗi nghiệp vụ đó trong bối cảnh bán sản phẩm công nghệ.

## 1.2. Mục tiêu hệ thống NTech
- Hỗ trợ người dùng mua hàng trực tuyến thuận tiện.
- Hỗ trợ quản trị viên vận hành hệ thống hiệu quả.
- Đảm bảo tính rõ ràng và kiểm soát trong các nghiệp vụ liên quan tiền (ví điện tử).

## 1.3. Thành phần nghiệp vụ chính
Theo tài liệu hệ thống và cấu trúc mã nguồn, NTech gồm các nhóm chức năng:
1. Xác thực người dùng (đăng ký/đăng nhập/khôi phục mật khẩu).
2. Quản lý sản phẩm và danh mục.
3. Tạo và theo dõi đơn hàng.
4. Nạp ví theo mô hình gửi yêu cầu chờ admin duyệt.
5. Mã giảm giá (coupon).
6. Danh sách yêu thích (wishlist).
7. Thông báo trong hệ thống.
8. Chat hỗ trợ khách hàng.
9. Dashboard quản trị.

## 1.4. Ý nghĩa đề tài
- **Thực tiễn:** bám sát quy trình mua bán online phổ biến.
- **Học thuật:** thể hiện quy trình phân tích, thiết kế, triển khai, kiểm định bằng chứng.

## 1.5. Giải thích dễ hiểu
Có thể hình dung NTech như một cửa hàng online có hai phần:
- **Phần ngoài quầy:** nơi khách xem và mua hàng.
- **Phần hậu trường:** nơi quản trị viên kiểm tra đơn, duyệt yêu cầu ví, xử lý vận hành.

Website là cầu nối để hai phần này phối hợp trơn tru trên cùng một hệ thống dữ liệu.

---

# CHƯƠNG 2: CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ

## 2.1. Các khái niệm cơ bản

### 2.1.1. Frontend là gì?
Frontend là phần giao diện mà người dùng trực tiếp nhìn thấy và bấm vào. Ví dụ: trang chủ, trang sản phẩm, giỏ hàng, nút đặt mua.

### 2.1.2. Backend là gì?
Backend là phần xử lý ở phía máy chủ. Khi người dùng bấm “Đặt hàng”, backend kiểm tra dữ liệu, tạo đơn và lưu lại.

### 2.1.3. API là gì?
API là cách frontend và backend “nói chuyện” với nhau.
Ví dụ: frontend gửi yêu cầu “lấy danh sách sản phẩm”, backend trả về dữ liệu để giao diện hiển thị.

### 2.1.4. Database là gì?
Database là kho lưu trữ dữ liệu có tổ chức: thông tin tài khoản, sản phẩm, đơn hàng, giao dịch, tin nhắn hỗ trợ.

### 2.1.5. JWT là gì?
JWT là một “thẻ xác nhận” sau khi đăng nhập. Khi gửi yêu cầu quan trọng, người dùng đính kèm JWT để hệ thống biết đó là ai và có quyền gì.

### 2.1.6. Docker là gì?
Docker là công cụ đóng gói ứng dụng để chạy đồng nhất giữa nhiều máy.
Trong NTech đã có cấu hình Docker, nhưng lần kiểm tra gần nhất chưa chạy được vì Docker daemon trên máy host chưa bật.

## 2.2. Công nghệ dùng trong NTech
- **Backend:** FastAPI, SQLAlchemy, SQLite.
- **Frontend:** React, TypeScript, Vite, Tailwind CSS.
- **Realtime:** WebSocket cho chat hỗ trợ theo thời gian thực.

## 2.3. Lý do chọn công nghệ
Các công nghệ trên phù hợp đồ án vì:
- Dễ tiếp cận và phát triển theo module.
- Dễ kiểm thử và đối chiếu API.
- Đủ khả năng triển khai đầy đủ nghiệp vụ TMĐT ở quy mô đồ án.

## 2.4. Giải thích dễ hiểu
Nếu ví hệ thống như một nhà hàng online:
- **Frontend** là menu và bàn gọi món.
- **Backend** là bếp xử lý món.
- **API** là phiếu gọi món giữa bàn và bếp.
- **Database** là sổ lưu đơn và lịch sử khách.
- **JWT** là thẻ nhận diện khách/nhân viên.
- **Docker** là bộ đóng gói để mang cả mô hình chạy giống nhau ở nơi khác.

---

# CHƯƠNG 3: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 3.1. Phân tích yêu cầu chức năng

### 3.1.1. Nhóm người dùng
- Đăng ký, đăng nhập, quản lý hồ sơ.
- Xem sản phẩm, đặt hàng, theo dõi đơn.
- Gửi yêu cầu nạp ví và theo dõi trạng thái.
- Dùng wishlist, đánh giá sản phẩm, nhận thông báo.
- Chat hỗ trợ khi cần.

### 3.1.2. Nhóm quản trị viên
- Quản lý dữ liệu sản phẩm, danh mục, banner, coupon.
- Quản lý đơn hàng và người dùng.
- Duyệt/từ chối yêu cầu nạp ví.
- Theo dõi dashboard và hỗ trợ hội thoại khách hàng.

## 3.2. Yêu cầu phi chức năng
- Bảo mật bằng cơ chế xác thực và phân quyền.
- Đảm bảo nhất quán dữ liệu ở luồng ví và giao dịch.
- Dễ bảo trì nhờ cấu trúc module rõ ràng.

## 3.3. Thiết kế kiến trúc tổng thể
Hệ thống gồm 3 lớp chính:
1. **Frontend:** nhận thao tác từ người dùng.
2. **Backend:** xử lý nghiệp vụ và trả kết quả.
3. **Database:** lưu dữ liệu lâu dài.

Luồng xử lý chính:
Frontend gửi yêu cầu → Backend kiểm tra quyền và xử lý → Database cập nhật dữ liệu → Backend trả phản hồi → Frontend hiển thị kết quả.

Riêng chat hỗ trợ realtime dùng thêm WebSocket để gửi nhận tin ngay lập tức.

## 3.4. Thiết kế dữ liệu nghiệp vụ
Các bảng chính gồm: users, categories, products, orders, order_items, transactions, reviews, wishlists, coupons, notifications, banners, support_conversations, support_messages, deposit_requests.

Quan hệ nổi bật:
- User liên kết nhiều đơn hàng, giao dịch, thông báo, yêu cầu nạp ví.
- Một hội thoại hỗ trợ có nhiều tin nhắn.
- Yêu cầu nạp ví liên kết user và transaction khi duyệt thành công.

## 3.5. Thiết kế API theo nhóm nghiệp vụ
- **Auth API:** xử lý đăng ký/đăng nhập/khôi phục mật khẩu.
- **Product API:** xử lý xem và quản trị sản phẩm.
- **Order API:** tạo và quản lý đơn hàng.
- **Wallet API:** gửi yêu cầu nạp, admin duyệt/từ chối; endpoint nạp trực tiếp cũ trả 410.
- **Support API + WebSocket:** hỗ trợ hội thoại user-admin.

## 3.6. Giải thích dễ hiểu
Có thể hiểu Chương 3 là bản “sơ đồ vận hành” của cửa hàng:
- Khách bấm mua hàng ở giao diện.
- Hệ thống hậu trường kiểm tra thông tin.
- Dữ liệu được ghi vào kho.
- Kết quả quay lại màn hình cho khách.

Nhờ thiết kế theo lớp rõ ràng, mỗi phần có nhiệm vụ riêng, dễ sửa và dễ mở rộng.

---

# CHƯƠNG 4: TRIỂN KHAI, KIỂM THỬ VÀ ĐÁNH GIÁ

## 4.1. Triển khai hệ thống
- Backend triển khai theo từng router nghiệp vụ trong thư mục [`backend/app/routers/`](../backend/app/routers).
- Frontend triển khai theo page/component trong [`frontend/src/pages/`](../frontend/src/pages) và [`frontend/src/components/`](../frontend/src/components).
- Hệ thống bám đúng định hướng TMĐT của NTech theo codemap.

## 4.2. Kết quả kiểm thử có bằng chứng

### 4.2.1. Pipeline WALLET-APPROVAL-001
Theo evidence trong tài liệu nội bộ:
- **Integration:** ✅ PASS, 19/19 checks.
- **QC:** ✅ PASS, 17 PASS / 1 MINOR / 0 FAIL.
- **Reviewer:** ✅ APPROVED.

Điều này xác nhận luồng ví có phê duyệt hoạt động đúng: người dùng gửi yêu cầu, hệ thống chặn trùng pending, admin duyệt/từ chối đúng quyền, cập nhật số dư và giao dịch nhất quán.

### 4.2.2. Trạng thái pipeline khác
- **LIVE-CHAT-001:** IN PROGRESS.
- **CSV-EXPORT-001:** IN PROGRESS.
- **DOCKERIZE-001:** ❌ FAIL do môi trường host chưa có Docker daemon đang chạy.

## 4.3. Đánh giá tổng thể
### 4.3.1. Điểm đạt được
- Bao phủ được các nghiệp vụ chính của website thương mại điện tử.
- Có quy trình kiểm định nhiều tầng cho tính năng quan trọng (Integration → QC → Reviewer).

### 4.3.2. Hạn chế
- Một số pipeline vẫn đang tiếp tục hoàn thiện.
- Tồn tại một số mục minor/tech-debt theo audit nhưng không chặn phát hành.

### 4.3.3. Hướng phát triển
- Hoàn tất chuỗi kiểm định cho live chat realtime.
- Xử lý các issue minor trong audit.
- Cải thiện khả năng triển khai môi trường container ổn định.

## 4.4. Giải thích dễ hiểu
Chương 4 trả lời câu hỏi: “Hệ thống chạy có tốt không?”
- Với tính năng ví, dự án đã có bằng chứng rõ ràng là chạy đúng.
- Với các phần khác đang làm dở, báo cáo cũng ghi đúng trạng thái “đang tiến hành”, không khẳng định quá mức.

Cách trình bày này giúp người đọc tin vào kết quả vì có chứng cứ thay vì chỉ mô tả cảm tính.

---

# KẾT LUẬN
Đồ án đã xây dựng được website thương mại điện tử NTech với các thành phần cốt lõi của một hệ thống bán hàng online: tài khoản, sản phẩm, đơn hàng, ví có phê duyệt admin, khuyến mãi, wishlist, thông báo, hỗ trợ khách hàng và quản trị.

Về mặt chất lượng, pipeline WALLET-APPROVAL-001 đã có bằng chứng đầy đủ ở 3 tầng (Integration PASS, QC PASS, Reviewer APPROVED), cho thấy hệ thống xử lý đúng nghiệp vụ và đúng phân quyền ở một luồng quan trọng liên quan tài chính.

Đồng thời, báo cáo cũng phản ánh trung thực các phần còn đang triển khai (LIVE-CHAT-001, CSV-EXPORT-001) và khó khăn môi trường triển khai Docker ở thời điểm kiểm tra. Kết quả này cho thấy dự án đã có nền tảng tốt, có thể tiếp tục hoàn thiện để đạt mức sẵn sàng cao hơn.

---

# TÀI LIỆU THAM KHẢO
[1] FastAPI Documentation, https://fastapi.tiangolo.com/ (truy cập năm 2026).

[2] SQLAlchemy Documentation, https://docs.sqlalchemy.org/ (truy cập năm 2026).

[3] React Documentation, https://react.dev/ (truy cập năm 2026).

[4] TypeScript Documentation, https://www.typescriptlang.org/docs/ (truy cập năm 2026).

[5] Vite Documentation, https://vitejs.dev/guide/ (truy cập năm 2026).

[6] Tailwind CSS Documentation, https://tailwindcss.com/docs (truy cập năm 2026).

[7] RFC 7519 — JSON Web Token (JWT), https://www.rfc-editor.org/rfc/rfc7519.

[8] Tài liệu nội bộ dự án NTech: [`docs/codemap.md`](docs/codemap.md), [`docs/project.md`](docs/project.md), [`docs/audit.md`](docs/audit.md).

---

## BA Specs — DOC-LONGFORM-001

### Classification
**Type:** IMPROVEMENT (mở rộng luận văn theo hướng chi tiết lý thuyết, tăng chiều sâu học thuật, giữ đúng phạm vi hệ thống NTech hiện có).

### Contract
**Goal:** Soạn nội dung dài theo cấu trúc Mở đầu, Chương 1-4, Kết luận, Tài liệu tham khảo để có thể đưa vào Word ở mức tương đương ~30 trang (phụ thuộc font/line spacing), dùng trực tiếp cho pipeline DOC-LONGFORM-001.

**Constraints:**
- Nguồn sự thật bắt buộc: [`docs/codemap.md`](docs/codemap.md), [`docs/project.md`](docs/project.md), [`docs/audit.md`](docs/audit.md), và mã nguồn thực tế trong [`backend/app/`](../backend/app), [`frontend/src/`](../frontend/src).
- Không bịa benchmark định lượng, không bịa feature chưa có trong code.
- Trạng thái pipeline phải nhất quán:
  - WALLET-APPROVAL-001: Integration PASS, QC PASS, Reviewer APPROVED.
  - LIVE-CHAT-001: IN PROGRESS.
  - CSV-EXPORT-001: IN PROGRESS.
  - DOCKERIZE-001: FAIL do daemon host.
  - DOCKER-HOTFIX-001: đã có Integration PASS cho runtime compose/hai cổng HTTP.

**Output:** Bộ nội dung học thuật vừa phải, dễ đọc, bám sát nghiệp vụ TMĐT NTech, có heading rõ để agent Code đổ `.docx`.

**Failure:** Lệch trạng thái pipeline, nêu chức năng không tồn tại, hoặc thiếu chiều sâu các phần lý thuyết/phân tích nghiệp vụ/thiết kế/kiểm thử.

### API Contract (Documentation Scope)
- Không thêm API mới.
- Chỉ mô tả API đang hiện hữu: auth, sản phẩm, đơn hàng, ví duyệt admin, coupon, wishlist, reviews, notifications, banners, support chat REST/WS, admin thống kê.

### BE/FE Tasks (Doc)
- **BE-doc:** diễn giải kiến trúc backend từ [`backend/app/main.py`](../backend/app/main.py), [`backend/app/models.py`](../backend/app/models.py), [`backend/app/routers/`](../backend/app/routers).
- **FE-doc:** diễn giải luồng người dùng/admin từ [`frontend/src/pages/`](../frontend/src/pages), [`frontend/src/components/`](../frontend/src/components).
- **Pipeline-doc:** trình bày kết quả có chứng cứ theo [`docs/project.md`](docs/project.md), [`docs/audit.md`](docs/audit.md).

### Acceptance Criteria
- AC-01: Đủ khung MỞ ĐẦU, CHƯƠNG 1-4, KẾT LUẬN, TÀI LIỆU THAM KHẢO.
- AC-02: Lý do chọn đề tài được mở rộng rõ rệt, nhiều lớp lập luận.
- AC-03: Có phân tích nghiệp vụ cụ thể: giỏ hàng, đơn hàng, khuyến mãi, ví, quản trị, chat hỗ trợ.
- AC-04: Mô tả thiết kế hệ thống và kiểm thử bám đúng codebase/pipeline.
- AC-05: Không có số liệu benchmark tự bịa.

# MỞ ĐẦU

## 1. Lý do chọn đề tài
Thương mại điện tử trong bối cảnh hiện nay không còn là xu hướng ngắn hạn mà đã trở thành cấu phần vận hành chính của nhiều doanh nghiệp bán lẻ. Với nhóm sản phẩm công nghệ, hành vi mua sắm trực tuyến diễn ra theo chuỗi quyết định khá dài: người dùng tra cứu thông tin, đối chiếu thông số, tham khảo đánh giá, cân nhắc khuyến mãi và chính sách hậu mãi trước khi đặt đơn. Vì vậy, một website TMĐT hiệu quả không chỉ là nơi “trưng bày hàng hóa”, mà phải tổ chức được toàn bộ luồng nghiệp vụ trước - trong - sau bán hàng.

Đề tài “Xây dựng website thương mại điện tử NTech” được chọn vì có tính thực tiễn cao và phù hợp mục tiêu đồ án tốt nghiệp theo hướng xây dựng hệ thống hoàn chỉnh. Bài toán đủ rộng để thể hiện năng lực phân tích nghiệp vụ, thiết kế dữ liệu, thiết kế API, triển khai giao diện và kiểm định chất lượng, nhưng vẫn đủ tập trung để kiểm soát phạm vi. Đặc biệt, đề tài cho phép chứng minh một điểm rất quan trọng trong kỹ thuật phần mềm: chất lượng của một ứng dụng TMĐT phụ thuộc nhiều vào mức độ chặt chẽ của quy trình nghiệp vụ, không chỉ phụ thuộc vào giao diện.

Ở góc độ học thuật, đề tài giúp kết nối giữa lý thuyết hệ thống thông tin và triển khai thực hành. Các khái niệm như phân quyền, nhất quán dữ liệu giao dịch, đồng bộ trạng thái đơn hàng, hay truyền thông thời gian thực không còn ở dạng lý thuyết rời rạc, mà được đặt trong ngữ cảnh nghiệp vụ cụ thể. Ví dụ, với quy trình ví điện tử, hệ thống không cộng số dư ngay khi user yêu cầu nạp mà áp dụng cơ chế chờ admin duyệt, qua đó giảm rủi ro thao tác sai và đảm bảo tính kiểm soát tài chính.

Đề tài cũng có ý nghĩa thực tiễn ở khía cạnh vận hành. NTech tổ chức song song hai không gian nghiệp vụ: không gian người dùng (xem hàng, mua hàng, theo dõi đơn, quản lý ví) và không gian quản trị (điều phối sản phẩm, đơn hàng, mã giảm giá, duyệt yêu cầu nạp ví, hỗ trợ hội thoại). Việc thiết kế hai lớp vận hành này trên cùng nền dữ liệu thống nhất giúp đồ án phản ánh gần hơn với mô hình doanh nghiệp số hiện nay.

Một lý do quan trọng khác là khả năng kiểm chứng kết quả bằng chứng cứ pipeline. Thay vì dừng ở mô tả “đã làm”, dự án có tầng xác minh Integration, QC, Reviewer cho các hạng mục trọng yếu. Điều này nâng chất lượng báo cáo từ dạng mô tả kinh nghiệm sang dạng báo cáo có khả năng đối chiếu và truy vết, phù hợp tinh thần nghiên cứu ứng dụng trong đồ án tốt nghiệp.

## 2. Mục tiêu nghiên cứu
- Xây dựng hệ thống website TMĐT NTech có đầy đủ nhóm chức năng cốt lõi cho user và admin.
- Trình bày rõ nền tảng lý thuyết phục vụ thiết kế và triển khai hệ thống web TMĐT.
- Phân tích nghiệp vụ trọng tâm: sản phẩm, giỏ hàng/đơn hàng, khuyến mãi, ví, quản trị, chat hỗ trợ.
- Làm rõ kiến trúc hệ thống theo hướng tách lớp frontend - backend - database.
- Đánh giá kết quả theo bằng chứng pipeline thực tế, tránh khẳng định vượt phạm vi.

## 3. Đối tượng và phạm vi nghiên cứu
- **Đối tượng:** hệ thống NTech trong repository hiện tại.
- **Phạm vi nghiệp vụ:** auth, sản phẩm, danh mục, đơn hàng, wallet approval, coupon, wishlist, reviews, notifications, banners, support chat, admin dashboard.
- **Phạm vi kỹ thuật:** FastAPI + SQLAlchemy + SQLite ở backend; React + TypeScript + Vite + Tailwind ở frontend; REST/WS cho truyền thông.
- **Giới hạn:** không triển khai benchmark hiệu năng quy mô lớn, không mở rộng hạ tầng đa node trong phạm vi báo cáo này.

## 4. Phương pháp thực hiện
- Thu thập và chuẩn hóa evidence từ tài liệu dự án.
- Đối chiếu với cấu trúc mã nguồn thực tế.
- Trình bày theo cấu trúc đồ án 4 chương.
- Đánh giá chất lượng dựa trên pipeline và audit đã có.

## 5. Bố cục báo cáo
Báo cáo gồm Mở đầu, Chương 1 đến Chương 4, Kết luận và Tài liệu tham khảo.

---

# CHƯƠNG 1: TỔNG QUAN VỀ BÀI TOÁN XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ NTECH

## 1.1. Bối cảnh chuyển đổi số và đặc thù ngành hàng công nghệ
Chuyển đổi số trong bán lẻ khiến website từ vai trò “kênh phụ” trở thành “hạ tầng vận hành” của doanh nghiệp. Đối với ngành hàng công nghệ, mức độ phụ thuộc vào hạ tầng số còn lớn hơn vì khách hàng thường đưa ra quyết định mua dựa trên dữ liệu kỹ thuật và trải nghiệm so sánh trực tuyến. Một hệ thống bán thiết bị công nghệ cần cho phép người dùng truy cập thông tin rõ ràng, cập nhật trạng thái nhanh, và nhận hỗ trợ kịp thời khi phát sinh vấn đề sau mua.

Trong bối cảnh đó, NTech được phát triển như một hệ thống TMĐT quy mô đồ án nhưng có đủ vòng đời nghiệp vụ: từ tiếp cận sản phẩm, phát sinh giao dịch, cho đến theo dõi và chăm sóc khách hàng. Cách tiếp cận này giúp đồ án không bị thiên lệch về giao diện, đồng thời tránh tình trạng “hệ thống demo” chỉ có các chức năng bề mặt.

## 1.2. Vấn đề cần giải quyết trong đề tài
Bài toán chính của đề tài là xây dựng một nền tảng có thể giải quyết đồng thời bốn nhóm nhu cầu:
1. Nhu cầu mua sắm của người dùng cuối: duyệt hàng, đặt đơn, quản lý lịch sử.
2. Nhu cầu vận hành của admin: quản trị sản phẩm, đơn hàng, ưu đãi, ví.
3. Nhu cầu kiểm soát rủi ro nghiệp vụ: đặc biệt ở luồng liên quan số dư ví.
4. Nhu cầu hỗ trợ và giữ trải nghiệm liên tục: thông báo, đánh giá, chat hỗ trợ.

Nếu chỉ xử lý tốt một vài nhóm nhu cầu trên, hệ thống khó đạt tính thực dụng. Vì vậy, luận văn định vị NTech là hệ thống cân bằng giữa “độ phủ nghiệp vụ” và “khả năng hoàn thành có kiểm chứng”.

## 1.3. Mục tiêu hệ thống theo góc nhìn doanh nghiệp và người dùng
### 1.3.1. Góc nhìn người dùng
Người dùng mong muốn:
- Tìm được sản phẩm phù hợp nhanh.
- Có dữ liệu đủ tin cậy để quyết định mua.
- Quy trình thanh toán/đặt hàng rõ ràng.
- Theo dõi đơn và nhận thông báo không bị đứt đoạn.
- Có kênh hỗ trợ khi gặp vấn đề.

### 1.3.2. Góc nhìn doanh nghiệp/admin
Doanh nghiệp cần:
- Quản trị dữ liệu sản phẩm nhất quán.
- Điều phối đơn hàng, kiểm soát trạng thái xử lý.
- Quản lý công cụ marketing (coupon, banner).
- Giảm rủi ro ở nghiệp vụ tài chính (ví nạp chờ duyệt).
- Theo dõi tổng quan vận hành qua dashboard.

## 1.4. Phạm vi chức năng tổng thể của NTech
Dựa trên hiện trạng codebase và codemap, hệ thống gồm các module chính:
- Xác thực: đăng ký/đăng nhập/khôi phục mật khẩu.
- Danh mục và sản phẩm: hiển thị + quản trị.
- Đơn hàng: tạo, theo dõi, cập nhật trạng thái.
- Ví và giao dịch: nạp theo cơ chế phê duyệt admin.
- Coupon: áp dụng và quản trị.
- Wishlist và reviews: tăng trải nghiệm mua sắm.
- Notifications: duy trì tương tác hậu giao dịch.
- Banners: tăng hiệu quả truyền thông nội dung.
- Chatbot AI rule-based (router riêng, không thay thế).
- Support chat user-admin (pipeline đang triển khai tiếp).
- Admin dashboard và nhóm trang quản trị.

## 1.5. Định nghĩa thành công của đề tài
Trong phạm vi luận văn này, thành công của đề tài không được đo bằng quy mô người dùng thật hay benchmark hiệu năng lớn, mà được đo theo ba tiêu chí:
1. Độ hoàn chỉnh chức năng cốt lõi của hệ thống TMĐT.
2. Độ đúng của nghiệp vụ và phân quyền theo thiết kế.
3. Độ tin cậy của kết quả thông qua evidence pipeline.

Cách định nghĩa này phù hợp bản chất đồ án tốt nghiệp: ưu tiên tính đúng đắn hệ thống và khả năng giải trình kiến trúc hơn là tối ưu cực hạn cho môi trường production quy mô lớn.

## 1.6. Các thách thức khi xây dựng website TMĐT trong phạm vi đồ án
Các thách thức chính bao gồm:
- Cân bằng giữa số lượng chức năng và chất lượng thực thi.
- Duy trì nhất quán dữ liệu khi nhiều module cùng tương tác.
- Quản lý phân quyền chặt giữa user và admin.
- Tránh mô tả vượt quá những gì codebase thực sự có.
- Đảm bảo pipeline và tài liệu đồng bộ, không mâu thuẫn.

Việc giải quyết những thách thức này là lý do đồ án tập trung vào kiến trúc module rõ ràng, contract API tường minh và quy trình đánh giá nhiều tầng.

## 1.7. Tiểu kết chương
Chương 1 đã đặt nền cho toàn bộ luận văn: bối cảnh thực tiễn, bài toán, phạm vi và tiêu chí đánh giá. Đây là cơ sở để chương 2 đi sâu vào lý thuyết và chương 3-4 trình bày thiết kế, triển khai, kiểm thử.

---

# CHƯƠNG 2: CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ ỨNG DỤNG

## 2.1. Cơ sở lý thuyết về hệ thống thương mại điện tử
Một hệ thống TMĐT có thể được mô hình hóa như hệ thống xử lý giao dịch trực tuyến, gồm ba thành phần nền tảng:
1. **Dữ liệu hàng hóa** (sản phẩm, danh mục, giá, tồn kho).
2. **Dữ liệu khách hàng** (tài khoản, hành vi mua, phản hồi).
3. **Dữ liệu giao dịch** (đơn hàng, thanh toán, trạng thái xử lý).

Mỗi thao tác của người dùng trên giao diện thực chất là một hành vi làm thay đổi trạng thái dữ liệu tại backend. Do đó, chất lượng TMĐT phụ thuộc trực tiếp vào thiết kế mô hình dữ liệu và luật nghiệp vụ, không chỉ phụ thuộc giao diện.

## 2.2. Kiến trúc client-server tách lớp và lợi ích
NTech sử dụng kiến trúc tách lớp frontend - backend - database.

### 2.2.1. Frontend
Frontend chịu trách nhiệm tương tác với người dùng: hiển thị thông tin, thu nhận thao tác, gửi request API, cập nhật trạng thái UI theo phản hồi backend.

### 2.2.2. Backend
Backend đóng vai trò trung tâm nghiệp vụ: xác thực, phân quyền, kiểm tra điều kiện, xử lý dữ liệu, và trả response chuẩn.

### 2.2.3. Database
Database là nguồn sự thật trạng thái hệ thống. Mọi nghiệp vụ quan trọng đều phải phản ánh đúng vào database để đảm bảo tính truy vết và nhất quán.

Lợi ích của tách lớp là mỗi tầng có trách nhiệm rõ ràng, thuận lợi mở rộng và kiểm thử độc lập.

## 2.3. REST API như hợp đồng giao tiếp FE-BE
Trong kiến trúc web hiện đại, REST API được xem như hợp đồng giữa frontend và backend. Nếu hợp đồng rõ, frontend có thể phát triển song song backend; nếu hợp đồng mơ hồ, lỗi tích hợp sẽ tăng mạnh.

NTech tổ chức API theo router nghiệp vụ, ví dụ auth/products/orders/wallet/support..., giúp:
- Dễ quản trị phạm vi từng module.
- Dễ truy vết lỗi theo nhóm nghiệp vụ.
- Dễ mở rộng mà không phá vỡ chức năng hiện có.

## 2.4. Xác thực JWT và mô hình phân quyền vai trò
JWT được dùng để truyền danh tính người dùng ở các request cần bảo vệ. Sau bước xác thực, backend áp dụng phân quyền theo role:
- Role user: truy cập luồng mua sắm và dữ liệu cá nhân.
- Role admin: truy cập nhóm endpoint quản trị.

Mô hình này đặc biệt quan trọng trong các luồng liên quan tiền và dữ liệu nhạy cảm. Ví dụ, endpoint admin của ví phải chặn user thường; endpoint danh sách yêu cầu nạp của user phải chỉ trả về dữ liệu thuộc user đó.

## 2.5. Lý thuyết nhất quán dữ liệu trong nghiệp vụ giao dịch
Nghiệp vụ giao dịch (đơn hàng, ví, transaction) đòi hỏi cập nhật đồng bộ nhiều thực thể. Nếu update rời rạc, hệ thống có thể tạo trạng thái mâu thuẫn (ví dụ số dư thay đổi nhưng thiếu transaction). Vì vậy, trong thiết kế cần coi tính nguyên tử và thứ tự cập nhật là nguyên tắc bắt buộc.

Ở phạm vi đồ án, luận văn tập trung diễn giải nhất quán ở mức nghiệp vụ ứng dụng và transaction database, không mở rộng sang giao dịch phân tán đa dịch vụ.

## 2.6. WebSocket cho bài toán thời gian thực
REST phù hợp mô hình request-response, nhưng kém hiệu quả khi cần cập nhật tức thời. Với hỗ trợ khách hàng realtime, WebSocket phù hợp hơn nhờ kết nối hai chiều liên tục.

NTech kết hợp:
- REST để lấy lịch sử, danh sách hội thoại, đánh dấu đã đọc.
- WebSocket để đẩy tin nhắn mới theo thời gian thực.

Cách kết hợp này phản ánh mô hình phổ biến trong hệ thống ứng dụng hiện đại.

## 2.7. Cơ sở lựa chọn công nghệ trong NTech
### 2.7.1. Backend: FastAPI + SQLAlchemy + SQLite
- FastAPI phù hợp cho API module hóa và định nghĩa schema rõ.
- SQLAlchemy thuận lợi ánh xạ model quan hệ.
- SQLite phù hợp môi trường đồ án, dễ setup và kiểm tra dữ liệu.

### 2.7.2. Frontend: React + TypeScript + Vite + Tailwind
- React tối ưu tổ chức UI theo component.
- TypeScript hỗ trợ giảm lỗi kiểu dữ liệu khi dự án mở rộng.
- Vite tăng tốc vòng lặp phát triển.
- Tailwind hỗ trợ thống nhất giao diện nhanh và nhất quán.

## 2.8. Cơ sở lý thuyết kiểm thử và đảm bảo chất lượng
Một sản phẩm phần mềm chỉ “hoàn thiện” khi có cơ chế kiểm tra độc lập. NTech áp dụng pipeline theo tầng:
1. Integration: kiểm chứng luồng hệ thống end-to-end.
2. QC: đối chiếu BA spec, security, code quality.
3. Reviewer: kết luận mức chấp nhận cuối.

Cách làm này tạo ra chứng cứ rõ ràng cho báo cáo, giúp kết quả mang tính học thuật cao hơn mô tả cảm tính.

## 2.9. Tiểu kết chương
Chương 2 đã trình bày khung lý thuyết và công nghệ làm nền cho quyết định phân tích-thiết kế ở chương 3.

---

# CHƯƠNG 3: PHÂN TÍCH NGHIỆP VỤ VÀ THIẾT KẾ HỆ THỐNG NTECH

## 3.1. Phân tích tác nhân và nhu cầu nghiệp vụ
### 3.1.1. Tác nhân User
User là tác nhân trung tâm của luồng mua sắm, với nhu cầu xuyên suốt từ trước mua đến sau mua:
- Truy cập và so sánh sản phẩm.
- Tạo đơn và theo dõi tiến trình xử lý.
- Áp dụng ưu đãi khi thanh toán.
- Quản lý ví, lịch sử giao dịch cá nhân.
- Nhận hỗ trợ khi phát sinh lỗi/khúc mắc.

### 3.1.2. Tác nhân Admin
Admin là tác nhân đảm bảo hệ thống vận hành ổn định:
- Quản lý danh mục và sản phẩm.
- Quản lý vòng đời đơn hàng.
- Kiểm soát chương trình khuyến mãi.
- Duyệt yêu cầu nạp ví và theo dõi giao dịch.
- Xử lý hội thoại hỗ trợ và giám sát vận hành qua dashboard.

### 3.1.3. Quan hệ giữa hai tác nhân
Nếu user tạo giá trị giao dịch thì admin tạo năng lực kiểm soát. Thiết kế nghiệp vụ phải đảm bảo hai phía tương tác trên cùng dữ liệu nhưng khác quyền thao tác, tránh xung đột và lạm quyền.

## 3.2. Phân tích nghiệp vụ giỏ hàng và đơn hàng
Luồng mua sắm có thể mô tả theo chuỗi:
1. User duyệt danh sách sản phẩm.
2. Chọn sản phẩm và đưa vào giỏ.
3. Thực hiện checkout.
4. Hệ thống tạo đơn hàng và các item tương ứng.
5. User theo dõi đơn, admin xử lý trạng thái.

Điểm quan trọng về BA là đảm bảo tính nhất quán giữa giá trị hiển thị trên frontend và giá trị xử lý trên backend. Nếu hai phía lệch cách tính hoặc lệch điều kiện áp mã, trải nghiệm người dùng sẽ mất tin cậy.

## 3.3. Phân tích nghiệp vụ khuyến mãi và quản trị ưu đãi
Coupon là công cụ tăng chuyển đổi nhưng có rủi ro nếu không kiểm soát đúng điều kiện. Trong hệ thống NTech, coupon cần được quản trị như một thực thể nghiệp vụ độc lập:
- Có mã định danh.
- Có loại và giá trị giảm.
- Có quy tắc áp dụng trong luồng đặt đơn.

Ở góc nhìn vận hành, coupon còn liên quan trực tiếp đến chiến lược bán hàng theo thời điểm. Vì vậy module này được đặt trong không gian admin để điều phối tập trung.

## 3.4. Phân tích nghiệp vụ ví điện tử theo hướng kiểm soát rủi ro
Đây là nghiệp vụ trọng yếu vì liên quan tài chính. NTech áp dụng mô hình “yêu cầu nạp chờ duyệt” thay cho nạp tức thì.

### 3.4.1. Luồng nghiệp vụ chuẩn
1. User gửi yêu cầu nạp với trạng thái ban đầu `pending`.
2. Admin nhận và xem danh sách yêu cầu.
3. Admin duyệt hoặc từ chối.
4. Nếu duyệt: cộng số dư ví, tạo giao dịch, cập nhật trạng thái yêu cầu.
5. Nếu từ chối: không đổi số dư, chỉ cập nhật trạng thái/ghi chú.

### 3.4.2. Lợi ích nghiệp vụ
- Tăng khả năng kiểm soát sai sót.
- Tạo dấu vết rõ cho kiểm tra nội bộ.
- Giảm rủi ro cập nhật số dư ngoài kiểm soát.

### 3.4.3. Cơ sở chứng cứ
Theo tài liệu pipeline và audit, module này đã có chuỗi bằng chứng tốt (Integration PASS, QC PASS, Reviewer APPROVED), nên có thể coi là luồng nghiệp vụ hoàn thiện nhất trong nhóm chức năng liên quan tiền.

## 3.5. Phân tích nghiệp vụ hỗ trợ khách hàng
NTech hiện tổ chức hai lớp hỗ trợ:
- Chatbot AI rule-based để trả lời nhanh nhóm câu hỏi phổ biến.
- Kênh support chat user-admin cho tương tác nghiệp vụ cần con người xử lý.

Cách tổ chức này phù hợp thực tiễn vận hành: tự động hóa phần lặp lại, ưu tiên nguồn lực admin cho tình huống cần can thiệp sâu.

## 3.6. Thiết kế kiến trúc tổng thể
### 3.6.1. Tầng trình bày (Frontend)
Tầng này gồm pages/components, đảm nhiệm thu nhận thao tác người dùng và render dữ liệu theo trạng thái API.

### 3.6.2. Tầng ứng dụng (Backend API)
Tầng backend tổ chức theo router nghiệp vụ, chịu trách nhiệm xác thực, phân quyền, validate và xử lý logic.

### 3.6.3. Tầng dữ liệu (Database)
Tầng dữ liệu lưu trạng thái hệ thống và liên kết nghiệp vụ qua các bảng quan hệ. Đây là nền tảng cho truy vấn thống kê và truy vết hoạt động.

### 3.6.4. Luồng dữ liệu tổng quát
Frontend request → Backend auth/validate/business logic → Database read/write → Backend response → Frontend cập nhật giao diện.

## 3.7. Thiết kế mô hình dữ liệu nghiệp vụ
Các thực thể cốt lõi gồm users, products, categories, orders, order_items, transactions, coupons, notifications, wishlists, reviews, banners, support_conversations, support_messages, deposit_requests.

Một số quan hệ quan trọng:
- User ↔ Orders / Transactions / Notifications / DepositRequests.
- Order ↔ OrderItems.
- SupportConversation ↔ SupportMessages.
- DepositRequest ↔ Transaction (khi duyệt).

Thiết kế quan hệ này phục vụ đồng thời hai mục tiêu: vận hành nghiệp vụ và khả năng giải trình dữ liệu khi kiểm thử/audit.

## 3.8. Thiết kế API theo miền nghiệp vụ
- **Auth API:** danh tính và phân quyền.
- **Products/Categories API:** quản trị catalog.
- **Orders API:** vòng đời đơn hàng.
- **Wallet API:** nạp ví có phê duyệt admin.
- **Coupons API:** áp dụng/điều phối ưu đãi.
- **Wishlist/Reviews/Notifications API:** tăng tương tác cá nhân hóa.
- **Support API + WS:** luồng hỗ trợ realtime.
- **Admin API:** tổng hợp dữ liệu vận hành.

Việc chia API theo miền giúp giảm coupling và hỗ trợ mở rộng module về sau.

## 3.9. Thiết kế giao diện và trải nghiệm người dùng
Từ góc nhìn UX nghiệp vụ:
- Nhóm trang user ưu tiên luồng mua liền mạch.
- Nhóm trang admin ưu tiên mật độ thông tin và thao tác vận hành.
- Thành phần chat được đặt theo ngữ cảnh hỗ trợ để tránh xung đột với luồng mua.

Nguyên tắc thiết kế chính: dễ hiểu, nhất quán, phản hồi rõ ràng khi thành công/lỗi.

## 3.10. Tiểu kết chương
Chương 3 đã làm rõ quan hệ giữa yêu cầu nghiệp vụ và quyết định thiết kế hệ thống. Đây là cơ sở trực tiếp cho chương 4 khi đánh giá triển khai và kiểm thử.

---

# CHƯƠNG 4: TRIỂN KHAI, KIỂM THỬ VÀ ĐÁNH GIÁ

## 4.1. Tổng quan triển khai hệ thống
Triển khai NTech được thực hiện theo hướng module hóa:
- Backend chia theo router trong `backend/app/routers/`.
- Frontend chia theo pages/components trong `frontend/src/`.
- Dữ liệu dùng SQLite, quản lý qua SQLAlchemy model.

Cách triển khai này cho phép phát triển song song theo nhóm chức năng và thuận lợi khi cần sửa cục bộ.

## 4.2. Triển khai backend theo các miền nghiệp vụ
Backend bao gồm các nhóm chính:
- Auth và phân quyền.
- Sản phẩm/danh mục.
- Đơn hàng.
- Ví và giao dịch.
- Coupon, review, wishlist, notifications, banners.
- Support chat (REST + WebSocket).

Điểm đáng chú ý là cấu trúc backend đi theo hướng “router theo nghiệp vụ” thay vì gom một khối lớn, giúp readability và maintainability tốt hơn.

## 4.3. Triển khai frontend theo hành trình người dùng
Frontend tổ chức các trang user/admin bám hành trình nghiệp vụ:
- User: Home, Products, ProductDetail, Cart, Checkout, Orders, Wallet, Profile...
- Admin: Dashboard, Products, Orders, Users, Coupons, Wallet, Chat...

Việc tách rõ khu vực user/admin giúp phản ánh đúng mô hình phân quyền và giảm rủi ro lẫn luồng thao tác.

## 4.4. Quy trình kiểm thử trong pipeline dự án
Dự án áp dụng kiểm thử theo nhiều tầng:
1. **Integration:** xác nhận luồng hoạt động liên tầng.
2. **QC:** đánh giá theo AC/spec + security + code quality.
3. **Reviewer:** phê duyệt mức sẵn sàng theo kiến trúc/chất lượng tổng thể.

Mô hình này đảm bảo mỗi kết luận chất lượng đều có nguồn chứng cứ, tăng độ tin cậy cho báo cáo.

## 4.5. Kết quả kiểm thử có chứng cứ
### 4.5.1. WALLET-APPROVAL-001
Đây là pipeline có kết quả rõ nhất và đủ ba tầng:
- Integration: PASS.
- QC: PASS (có minor non-blocking).
- Reviewer: APPROVED.

Ý nghĩa: luồng ví có phê duyệt đạt mức tin cậy tốt về cả nghiệp vụ, bảo mật phân quyền và khả năng vận hành thực tế trong phạm vi hệ thống.

### 4.5.2. LIVE-CHAT-001
Trạng thái hiện tại: IN PROGRESS. Hệ thống đã có cấu phần backend và contract chính, phần hoàn thiện toàn chuỗi pipeline vẫn đang tiếp tục.

### 4.5.3. CSV-EXPORT-001
Trạng thái hiện tại: IN PROGRESS. Chức năng xuất CSV dashboard được ghi nhận trong lộ trình, chưa đóng full pipeline.

### 4.5.4. DOCKERIZE-001 và DOCKER-HOTFIX-001
- DOCKERIZE-001 ghi nhận blocker môi trường tại thời điểm kiểm tra (daemon host chưa sẵn sàng).
- DOCKER-HOTFIX-001 đã có Integration PASS cho runtime compose với khả năng truy cập backend/frontend qua cổng HTTP.

Như vậy, luận văn phản ánh đúng nguyên tắc “đi tới đâu nói tới đó”, không diễn giải quá mức tình trạng phát hành.

## 4.6. Đánh giá chất lượng hệ thống
### 4.6.1. Điểm mạnh
- Bao phủ đầy đủ nhóm nghiệp vụ cốt lõi của TMĐT.
- Kiến trúc module rõ, dễ mở rộng.
- Có cơ chế phân quyền tương đối chặt chẽ.
- Có pipeline kiểm tra nhiều tầng cho tính năng trọng yếu.

### 4.6.2. Hạn chế
- Một số pipeline còn IN PROGRESS.
- Còn tồn tại minor tech-debt/cosmetic issue theo audit.
- Chưa có benchmark định lượng ở quy mô tải lớn (ngoài phạm vi hiện tại).

### 4.6.3. Tác động của hạn chế
Các hạn chế hiện tại không phủ định giá trị của hệ thống trong phạm vi đồ án, nhưng là đầu việc cần xử lý để tăng mức sẵn sàng nếu tiến tới môi trường vận hành rộng hơn.

## 4.7. Hướng phát triển
- Hoàn tất full pipeline cho live support chat.
- Đóng các issue minor theo audit để nâng chất lượng UX/kỹ thuật.
- Hoàn thiện thêm tài liệu vận hành và checklist triển khai.
- Mở rộng giám sát và logging ở mức hệ thống nếu chuyển sang môi trường production thực tế.

## 4.8. Tiểu kết chương
Chương 4 đã mô tả cách hệ thống được triển khai và kiểm định bằng chứng cứ cụ thể. Kết quả cho thấy NTech đạt mức hoàn thiện tốt trong phạm vi đồ án và có lộ trình cải tiến rõ ràng.

---

# KẾT LUẬN
Đồ án “Xây dựng website thương mại điện tử NTech” đã đạt mục tiêu xây dựng một hệ thống TMĐT có cấu trúc tương đối đầy đủ, bao gồm cả lớp trải nghiệm người dùng lẫn lớp vận hành quản trị. Các chức năng trọng tâm như quản lý sản phẩm, đơn hàng, khuyến mãi, ví, thông báo và hỗ trợ đã được tổ chức thành các miền nghiệp vụ rõ ràng, giúp hệ thống dễ hiểu, dễ mở rộng và dễ kiểm soát.

Về mặt chất lượng, việc có bằng chứng pipeline nhiều tầng cho WALLET-APPROVAL-001 là điểm mạnh nổi bật của dự án. Điều này cho thấy nhóm không chỉ triển khai chức năng mà còn chú trọng tính đúng đắn nghiệp vụ và phân quyền, đặc biệt ở luồng liên quan tài chính.

Bên cạnh đó, luận văn cũng phản ánh trung thực trạng thái các pipeline đang tiếp tục hoàn thiện (LIVE-CHAT-001, CSV-EXPORT-001) và bối cảnh vận hành Docker theo từng giai đoạn. Cách trình bày này đảm bảo tính khoa học, minh bạch và phù hợp tinh thần báo cáo kỹ thuật dựa trên chứng cứ.

Tổng thể, NTech có thể được xem là một nền tảng thực hành tốt cho bài toán TMĐT trong phạm vi đồ án tốt nghiệp: vừa đủ sâu về lý thuyết, vừa đủ thực tế về nghiệp vụ, và có nền tảng để tiếp tục nâng cấp theo định hướng sản phẩm dài hạn.

---

# TÀI LIỆU THAM KHẢO
[1] FastAPI Documentation, https://fastapi.tiangolo.com/.

[2] SQLAlchemy Documentation, https://docs.sqlalchemy.org/.

[3] React Documentation, https://react.dev/.

[4] TypeScript Documentation, https://www.typescriptlang.org/docs/.

[5] Vite Documentation, https://vitejs.dev/guide/.

[6] Tailwind CSS Documentation, https://tailwindcss.com/docs.

[7] RFC 7519 — JSON Web Token (JWT), https://www.rfc-editor.org/rfc/rfc7519.

[8] Tài liệu nội bộ dự án NTech: [`docs/codemap.md`](docs/codemap.md), [`docs/project.md`](docs/project.md), [`docs/audit.md`](docs/audit.md).
