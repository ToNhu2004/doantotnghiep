from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user, get_current_admin

router = APIRouter(prefix="/wallet", tags=["Wallet"])


@router.get("/balance")
def get_balance(current_user: models.User = Depends(get_current_user)):
    return {"balance": current_user.wallet_balance}


@router.post("/topup", status_code=410)
def topup_wallet_disabled():
    raise HTTPException(
        status_code=410,
        detail="Endpoint này đã bị vô hiệu hóa. Vui lòng sử dụng POST /api/wallet/deposit để gửi yêu cầu nạp tiền."
    )


@router.get("/transactions")
def get_transactions(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(models.Transaction).filter(models.Transaction.user_id == current_user.id)
    total = query.count()
    transactions = query.order_by(models.Transaction.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
    return jsonable_encoder({
        "items": [schemas.TransactionOut.model_validate(t) for t in transactions],
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit,
        "balance": current_user.wallet_balance
    })


# Admin: top up for any user (unchanged)
@router.post("/admin/topup/{user_id}")
def admin_topup(
    user_id: int,
    data: schemas.WalletTopup,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    balance_before = user.wallet_balance
    user.wallet_balance += data.amount

    transaction = models.Transaction(
        user_id=user.id,
        type=models.TransactionType.topup,
        amount=data.amount,
        balance_before=balance_before,
        balance_after=user.wallet_balance,
        description=f"Admin top-up: +{data.amount:,.0f} VND"
    )
    db.add(transaction)
    db.commit()

    return {"message": f"Topped up {data.amount:,.0f} VND for user {user.username}", "new_balance": user.wallet_balance}


# ==================== DEPOSIT REQUEST ENDPOINTS ====================

@router.post("/deposit", response_model=schemas.DepositRequestOut, status_code=201)
def submit_deposit_request(
    data: schemas.DepositRequestCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """User submits a deposit request. Only 1 pending request allowed at a time."""
    # Check no existing pending request
    existing = db.query(models.DepositRequest).filter(
        models.DepositRequest.user_id == current_user.id,
        models.DepositRequest.status == models.DepositRequestStatus.pending
    ).first()
    if existing:
        raise HTTPException(
            status_code=409,
            detail="Bạn đã có yêu cầu nạp tiền đang chờ xử lý"
        )

    # Create deposit request
    deposit_req = models.DepositRequest(
        user_id=current_user.id,
        amount=data.amount,
        note=data.note,
        status=models.DepositRequestStatus.pending
    )
    db.add(deposit_req)
    db.flush()  # get deposit_req.id before commit

    # Notify all admins
    admins = db.query(models.User).filter(models.User.role == models.UserRole.admin).all()
    for admin_user in admins:
        notification = models.Notification(
            user_id=admin_user.id,
            type=models.NotificationType.system,
            title="Yêu cầu nạp tiền mới",
            message=(
                f"Người dùng {current_user.full_name} ({current_user.username}) "
                f"yêu cầu nạp {data.amount:,.0f} VND. Vui lòng kiểm tra và phê duyệt."
            ),
            link="/admin/wallet"
        )
        db.add(notification)

    db.commit()
    db.refresh(deposit_req)
    return schemas.DepositRequestOut.model_validate(deposit_req)


@router.get("/deposit", response_model=schemas.DepositRequestListResponse)
def get_my_deposit_requests(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """User gets their own deposit requests, paginated."""
    query = db.query(models.DepositRequest).filter(
        models.DepositRequest.user_id == current_user.id
    )
    if status:
        try:
            status_enum = models.DepositRequestStatus(status)
            query = query.filter(models.DepositRequest.status == status_enum)
        except ValueError:
            raise HTTPException(status_code=422, detail=f"Invalid status: {status}")

    total = query.count()
    items = query.order_by(models.DepositRequest.created_at.desc()).offset((page - 1) * limit).limit(limit).all()

    return schemas.DepositRequestListResponse(
        items=[schemas.DepositRequestOut.model_validate(r) for r in items],
        total=total,
        page=page,
        pages=(total + limit - 1) // limit
    )


@router.get("/admin/deposits", response_model=schemas.DepositRequestAdminListResponse)
def admin_list_deposit_requests(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    user_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    """Admin lists all deposit requests with optional filters."""
    query = db.query(models.DepositRequest)

    if status:
        try:
            status_enum = models.DepositRequestStatus(status)
            query = query.filter(models.DepositRequest.status == status_enum)
        except ValueError:
            raise HTTPException(status_code=422, detail=f"Invalid status: {status}")

    if user_id:
        query = query.filter(models.DepositRequest.user_id == user_id)

    total = query.count()
    items = query.order_by(models.DepositRequest.created_at.desc()).offset((page - 1) * limit).limit(limit).all()

    return schemas.DepositRequestAdminListResponse(
        items=[schemas.DepositRequestWithUser.model_validate(r) for r in items],
        total=total,
        page=page,
        pages=(total + limit - 1) // limit
    )


@router.post("/admin/deposits/{deposit_id}/approve", response_model=schemas.DepositRequestOut)
def admin_approve_deposit(
    deposit_id: int,
    data: schemas.DepositRequestAction,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    """Admin approves a deposit request. Atomically credits wallet + creates transaction."""
    deposit_req = db.query(models.DepositRequest).filter(
        models.DepositRequest.id == deposit_id
    ).first()
    if not deposit_req:
        raise HTTPException(status_code=404, detail="Không tìm thấy yêu cầu nạp tiền")
    if deposit_req.status != models.DepositRequestStatus.pending:
        raise HTTPException(status_code=409, detail="Yêu cầu này đã được xử lý")

    # Load the user
    user = db.query(models.User).filter(models.User.id == deposit_req.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")

    # Atomic operations
    balance_before = user.wallet_balance
    new_balance = balance_before + deposit_req.amount
    user.wallet_balance = new_balance

    transaction = models.Transaction(
        user_id=user.id,
        type=models.TransactionType.topup,
        amount=deposit_req.amount,
        balance_before=balance_before,
        balance_after=new_balance,
        description=f"Nạp tiền được duyệt: +{deposit_req.amount:,.0f} VND (#{deposit_id})"
    )
    db.add(transaction)
    db.flush()  # get transaction.id

    deposit_req.status = models.DepositRequestStatus.approved
    deposit_req.transaction_id = transaction.id
    deposit_req.reviewed_by = admin.id
    deposit_req.reviewed_at = datetime.utcnow()
    if data.admin_note:
        deposit_req.admin_note = data.admin_note

    # Notification to user
    notification = models.Notification(
        user_id=user.id,
        type=models.NotificationType.system,
        title="Yêu cầu nạp tiền được chấp thuận",
        message=(
            f"Yêu cầu nạp {deposit_req.amount:,.0f} VND của bạn đã được admin chấp thuận. "
            f"Số dư ví đã được cập nhật: {new_balance:,.0f} VND."
        ),
        link="/wallet"
    )
    db.add(notification)

    db.commit()
    db.refresh(deposit_req)
    return schemas.DepositRequestOut.model_validate(deposit_req)


@router.post("/admin/deposits/{deposit_id}/reject", response_model=schemas.DepositRequestOut)
def admin_reject_deposit(
    deposit_id: int,
    data: schemas.DepositRequestAction,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    """Admin rejects a deposit request. No wallet change."""
    deposit_req = db.query(models.DepositRequest).filter(
        models.DepositRequest.id == deposit_id
    ).first()
    if not deposit_req:
        raise HTTPException(status_code=404, detail="Không tìm thấy yêu cầu nạp tiền")
    if deposit_req.status != models.DepositRequestStatus.pending:
        raise HTTPException(status_code=409, detail="Yêu cầu này đã được xử lý")

    deposit_req.status = models.DepositRequestStatus.rejected
    deposit_req.admin_note = data.admin_note
    deposit_req.reviewed_by = admin.id
    deposit_req.reviewed_at = datetime.utcnow()

    admin_note_text = data.admin_note or "Không có lý do cụ thể"

    # Notification to user
    notification = models.Notification(
        user_id=deposit_req.user_id,
        type=models.NotificationType.system,
        title="Yêu cầu nạp tiền bị từ chối",
        message=(
            f"Yêu cầu nạp {deposit_req.amount:,.0f} VND của bạn đã bị từ chối. "
            f"Lý do: {admin_note_text}. Vui lòng liên hệ admin để biết thêm chi tiết."
        ),
        link="/wallet"
    )
    db.add(notification)

    db.commit()
    db.refresh(deposit_req)
    return schemas.DepositRequestOut.model_validate(deposit_req)
