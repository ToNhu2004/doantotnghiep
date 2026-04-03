from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user, get_current_admin

router = APIRouter(prefix="/wallet", tags=["Wallet"])


@router.get("/balance")
def get_balance(current_user: models.User = Depends(get_current_user)):
    return {"balance": current_user.wallet_balance}


@router.post("/topup")
def topup_wallet(
    data: schemas.WalletTopup,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    balance_before = current_user.wallet_balance
    current_user.wallet_balance += data.amount

    transaction = models.Transaction(
        user_id=current_user.id,
        type=models.TransactionType.topup,
        amount=data.amount,
        balance_before=balance_before,
        balance_after=current_user.wallet_balance,
        description=f"Wallet top-up: +{data.amount:,.0f} VND"
    )
    db.add(transaction)
    db.commit()
    db.refresh(current_user)

    return {
        "message": "Top-up successful",
        "amount": data.amount,
        "new_balance": current_user.wallet_balance
    }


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


# Admin: top up for any user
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
