from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect, Query, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
import json
from jose import JWTError, jwt
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user, get_current_admin
from app.config import settings
from app.models import ConversationStatus, SenderRole

router = APIRouter(prefix="/support", tags=["Support Chat"])


# ---- Connection Manager ----
class ConnectionManager:
    def __init__(self):
        self.active_users: dict = {}   # conv_id -> websocket
        self.active_admins: set = set()

    async def connect_user(self, conv_id: int, ws: WebSocket):
        await ws.accept()
        self.active_users[conv_id] = ws

    async def connect_admin(self, ws: WebSocket):
        await ws.accept()
        self.active_admins.add(ws)

    def disconnect_user(self, conv_id: int):
        self.active_users.pop(conv_id, None)

    def disconnect_admin(self, ws: WebSocket):
        self.active_admins.discard(ws)

    async def send_to_user(self, conv_id: int, data: dict):
        ws = self.active_users.get(conv_id)
        if ws:
            try:
                await ws.send_text(json.dumps(data))
            except Exception:
                self.active_users.pop(conv_id, None)

    async def broadcast_to_admins(self, data: dict):
        disconnected = set()
        for ws in self.active_admins:
            try:
                await ws.send_text(json.dumps(data))
            except Exception:
                disconnected.add(ws)
        self.active_admins -= disconnected


manager = ConnectionManager()


# ---- REST Endpoints ----

@router.get("/conversations", response_model=schemas.PaginatedConversations)
def list_conversations(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin),
):
    """Admin only — paginated list of all support conversations with last message info."""
    offset = (page - 1) * limit
    total = db.query(models.SupportConversation).count()
    conversations = (
        db.query(models.SupportConversation)
        .order_by(models.SupportConversation.updated_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    items = []
    for conv in conversations:
        last_msg = (
            db.query(models.SupportMessage)
            .filter(models.SupportMessage.conversation_id == conv.id)
            .order_by(models.SupportMessage.created_at.desc())
            .first()
        )
        item = schemas.SupportConversationListItem(
            id=conv.id,
            user_id=conv.user_id,
            status=conv.status.value if hasattr(conv.status, 'value') else conv.status,
            unread_by_admin=conv.unread_by_admin,
            unread_by_user=conv.unread_by_user,
            created_at=conv.created_at,
            updated_at=conv.updated_at,
            user=schemas.UserOut.model_validate(conv.user),
            last_message=last_msg.content if last_msg else None,
            last_message_at=last_msg.created_at if last_msg else None,
        )
        items.append(item)

    return schemas.PaginatedConversations(items=items, total=total, page=page, limit=limit)


@router.get("/conversations/{conversation_id}/messages", response_model=schemas.PaginatedMessages)
def get_messages(
    conversation_id: int,
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Admin or conversation owner — paginated message history."""
    conv = db.query(models.SupportConversation).filter(
        models.SupportConversation.id == conversation_id
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if current_user.role != models.UserRole.admin and conv.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    offset = (page - 1) * limit
    total = db.query(models.SupportMessage).filter(
        models.SupportMessage.conversation_id == conversation_id
    ).count()
    messages = (
        db.query(models.SupportMessage)
        .filter(models.SupportMessage.conversation_id == conversation_id)
        .order_by(models.SupportMessage.created_at.asc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return schemas.PaginatedMessages(
        conversation_id=conversation_id,
        items=[schemas.SupportMessageOut.model_validate(m) for m in messages],
        total=total,
        page=page,
        limit=limit,
    )


@router.get("/my-conversation")
def get_my_conversation(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Authenticated user — returns their open conversation or null."""
    conv = db.query(models.SupportConversation).filter(
        models.SupportConversation.user_id == current_user.id,
        models.SupportConversation.status == ConversationStatus.open,
    ).first()
    if not conv:
        return {"conversation": None}
    return {"conversation": schemas.SupportConversationOut.model_validate(conv)}


@router.post("/conversations/{conversation_id}/read")
def mark_read(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Mark messages as read and reset unread counter for the caller's role."""
    conv = db.query(models.SupportConversation).filter(
        models.SupportConversation.id == conversation_id
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if current_user.role != models.UserRole.admin and conv.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    if current_user.role == models.UserRole.admin:
        # Admin is reading — reset unread_by_admin
        db.query(models.SupportMessage).filter(
            models.SupportMessage.conversation_id == conversation_id,
            models.SupportMessage.sender_role == SenderRole.user,
            models.SupportMessage.is_read == False,
        ).update({"is_read": True})
        conv.unread_by_admin = 0
    else:
        # User is reading — reset unread_by_user
        db.query(models.SupportMessage).filter(
            models.SupportMessage.conversation_id == conversation_id,
            models.SupportMessage.sender_role == SenderRole.admin,
            models.SupportMessage.is_read == False,
        ).update({"is_read": True})
        conv.unread_by_user = 0

    db.commit()
    return {"ok": True}


@router.patch("/conversations/{conversation_id}/status", response_model=schemas.SupportConversationOut)
async def update_conversation_status(
    conversation_id: int,
    body: schemas.ConversationStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin),
):
    """Admin only — close a conversation; broadcasts conversation_update WS frame."""
    conv = db.query(models.SupportConversation).filter(
        models.SupportConversation.id == conversation_id
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    conv.status = ConversationStatus.closed
    db.commit()
    db.refresh(conv)

    # Broadcast to all admins and the affected user
    frame = {
        "type": "conversation_update",
        "conversation_id": conversation_id,
        "status": "closed",
    }
    await manager.broadcast_to_admins(frame)
    await manager.send_to_user(conversation_id, frame)

    return schemas.SupportConversationOut.model_validate(conv)


# ---- WebSocket Handler ----

async def websocket_support_endpoint(websocket: WebSocket, token: str, db: Session):
    """
    WS endpoint mounted in main.py at /ws/support?token=<jwt>
    Roles:
      - user  → get/create open conversation, register in manager.active_users
      - admin → register in manager.active_admins
    Frames:
      user  sends: {"type":"user_message","content":"..."}
      admin sends: {"type":"admin_message","conversation_id":N,"content":"..."}
    """
    # 1. Decode JWT
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            await websocket.close(code=4001)
            return
        user_id = int(user_id)
    except JWTError:
        await websocket.close(code=4001)
        return

    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user or not user.is_active:
        await websocket.close(code=4001)
        return

    is_admin = user.role == models.UserRole.admin
    conv_id = None

    if is_admin:
        await manager.connect_admin(websocket)
    else:
        # Get or create open conversation for the user
        conv = db.query(models.SupportConversation).filter(
            models.SupportConversation.user_id == user.id,
            models.SupportConversation.status == ConversationStatus.open,
        ).first()
        is_new_conv = False
        if not conv:
            conv = models.SupportConversation(user_id=user.id)
            db.add(conv)
            db.commit()
            db.refresh(conv)
            is_new_conv = True
        conv_id = conv.id
        await manager.connect_user(conv_id, websocket)
        # Notify admins about new conversation
        if is_new_conv:
            new_conv_frame = {
                "type": "new_conversation",
                "conversation": {
                    "id": conv.id,
                    "user_id": conv.user_id,
                    "status": "open",
                    "unread_by_admin": 0,
                    "unread_by_user": 0,
                    "last_message": None,
                    "last_message_at": None,
                    "user": {
                        "id": user.id,
                        "full_name": user.full_name,
                        "username": user.username,
                    },
                },
            }
            await manager.broadcast_to_admins(new_conv_frame)
            # Tell the user their conversation ID
            await manager.send_to_user(conv.id, {
                "type": "conversation_created",
                "conversation": {
                    "id": conv.id,
                    "status": "open",
                    "unread_by_user": 0,
                },
            })

    try:
        while True:
            raw = await websocket.receive_text()
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                await websocket.send_text(json.dumps({"type": "error", "detail": "Invalid JSON"}))
                continue

            msg_type = data.get("type")
            content = data.get("content", "")

            # Validate content length
            if len(content) > 2000:
                await websocket.send_text(json.dumps({"type": "error", "detail": "Message too long (max 2000 chars)"}))
                continue

            if msg_type == "user_message" and not is_admin:
                # Re-fetch conv in case session expired
                conv = db.query(models.SupportConversation).filter(
                    models.SupportConversation.id == conv_id
                ).first()
                if not conv or conv.status == ConversationStatus.closed:
                    await websocket.send_text(json.dumps({"type": "error", "detail": "Conversation is closed"}))
                    continue

                msg = models.SupportMessage(
                    conversation_id=conv_id,
                    sender_id=user.id,
                    sender_role=SenderRole.user,
                    content=content,
                )
                db.add(msg)
                conv.unread_by_admin += 1
                db.commit()
                db.refresh(msg)

                frame = {
                    "type": "new_message",
                    "conversation_id": conv_id,
                    "message": {
                        "id": msg.id,
                        "conversation_id": conv_id,
                        "sender_id": msg.sender_id,
                        "sender_role": "user",
                        "content": msg.content,
                        "is_read": False,
                        "created_at": msg.created_at.isoformat() if msg.created_at else None,
                    },
                }
                # Echo back to sender so they see their own message confirmed
                await manager.send_to_user(conv_id, frame)
                await manager.broadcast_to_admins(frame)

            elif msg_type == "admin_message" and is_admin:
                target_conv_id = data.get("conversation_id")
                if not target_conv_id:
                    await websocket.send_text(json.dumps({"type": "error", "detail": "conversation_id required"}))
                    continue

                target_conv = db.query(models.SupportConversation).filter(
                    models.SupportConversation.id == target_conv_id
                ).first()
                if not target_conv or target_conv.status == ConversationStatus.closed:
                    await websocket.send_text(json.dumps({"type": "error", "detail": "Conversation not found or closed"}))
                    continue

                msg = models.SupportMessage(
                    conversation_id=target_conv_id,
                    sender_id=user.id,
                    sender_role=SenderRole.admin,
                    content=content,
                )
                db.add(msg)
                target_conv.unread_by_user += 1
                db.commit()
                db.refresh(msg)

                frame = {
                    "type": "new_message",
                    "conversation_id": target_conv_id,
                    "message": {
                        "id": msg.id,
                        "conversation_id": target_conv_id,
                        "sender_id": msg.sender_id,
                        "sender_role": "admin",
                        "content": msg.content,
                        "is_read": False,
                        "created_at": msg.created_at.isoformat() if msg.created_at else None,
                    },
                }
                await manager.send_to_user(target_conv_id, frame)
                # Echo to all admins so other admin panels stay in sync
                await manager.broadcast_to_admins(frame)

            else:
                await websocket.send_text(json.dumps({"type": "error", "detail": "Unknown message type or role mismatch"}))

    except WebSocketDisconnect:
        pass
    finally:
        if is_admin:
            manager.disconnect_admin(websocket)
        elif conv_id is not None:
            manager.disconnect_user(conv_id)
