from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime
import uuid
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user, get_current_admin

router = APIRouter(prefix="/orders", tags=["Orders"])


def generate_order_code():
    return f"GVN{uuid.uuid4().hex[:8].upper()}"


@router.post("", response_model=schemas.OrderOut)
def create_order(
    data: schemas.OrderCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Validate items and calculate total
    total = 0.0
    order_items_data = []

    for item in data.items:
        product = db.query(models.Product).filter(
            models.Product.id == item.product_id,
            models.Product.is_active == True
        ).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        if product.stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for {product.name}. Available: {product.stock}"
            )
        subtotal = product.price * item.quantity
        total += subtotal
        order_items_data.append({
            "product": product,
            "quantity": item.quantity,
            "unit_price": product.price,
            "subtotal": subtotal
        })

    # Apply coupon if provided
    discount_amount = 0.0
    coupon_code = None
    if data.coupon_code:
        coupon = db.query(models.Coupon).filter(
            models.Coupon.code == data.coupon_code.upper(),
            models.Coupon.is_active == True
        ).first()
        if coupon:
            if not (coupon.expires_at and coupon.expires_at < datetime.utcnow()):
                if not (coupon.usage_limit and coupon.used_count >= coupon.usage_limit):
                    if total >= coupon.min_order_amount:
                        if coupon.type == models.CouponType.percent:
                            d = total * coupon.value / 100
                            if coupon.max_discount:
                                d = min(d, coupon.max_discount)
                            discount_amount = round(d, 0)
                        else:
                            discount_amount = min(coupon.value, total)
                        coupon.used_count += 1
                        coupon_code = coupon.code

    final_total = max(total - discount_amount, 0)

    # Check wallet balance
    if data.payment_method == "wallet":
        if current_user.wallet_balance < final_total:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient wallet balance. Need {final_total:,.0f} VND, have {current_user.wallet_balance:,.0f} VND"
            )

    # Create order
    order = models.Order(
        order_code=generate_order_code(),
        user_id=current_user.id,
        total_amount=final_total,
        discount_amount=discount_amount,
        coupon_code=coupon_code,
        shipping_address=data.shipping_address,
        shipping_phone=data.shipping_phone,
        shipping_name=data.shipping_name,
        note=data.note,
        payment_method=data.payment_method,
        status=models.OrderStatus.pending
    )
    db.add(order)
    db.flush()

    # Create order items and update stock
    for item_data in order_items_data:
        order_item = models.OrderItem(
            order_id=order.id,
            product_id=item_data["product"].id,
            quantity=item_data["quantity"],
            unit_price=item_data["unit_price"],
            subtotal=item_data["subtotal"]
        )
        db.add(order_item)
        item_data["product"].stock -= item_data["quantity"]
        item_data["product"].sold_count += item_data["quantity"]

    # Deduct wallet & record transaction
    if data.payment_method == "wallet":
        balance_before = current_user.wallet_balance
        current_user.wallet_balance -= final_total
        order.status = models.OrderStatus.paid

        transaction = models.Transaction(
            user_id=current_user.id,
            order_id=order.id,
            type=models.TransactionType.purchase,
            amount=-final_total,
            balance_before=balance_before,
            balance_after=current_user.wallet_balance,
            description=f"Purchase order {order.order_code}"
        )
        db.add(transaction)

    # Always create order notification (regardless of payment method)
    discount_text = f" (Giảm {discount_amount:,.0f}₫)" if discount_amount > 0 else ""
    payment_text = "Ví GearShop" if data.payment_method == "wallet" else "Thanh toán khi nhận hàng"
    notif = models.Notification(
        user_id=current_user.id,
        type=models.NotificationType.order,
        title="🛍️ Đặt hàng thành công!",
        message=f"Đơn hàng #{order.order_code} đã được đặt thành công{discount_text}. "
                f"Tổng tiền: {final_total:,.0f}₫ | {payment_text}",
        link=f"/orders/{order.id}"
    )
    db.add(notif)

    db.commit()
    db.refresh(order)
    return order


@router.get("")
def list_my_orders(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    status: Optional[str] = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(models.Order).filter(models.Order.user_id == current_user.id)
    if status:
        query = query.filter(models.Order.status == status)
    total = query.count()
    orders = query.order_by(models.Order.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
    return jsonable_encoder({"items": [schemas.OrderOut.model_validate(o) for o in orders], "total": total, "page": page, "pages": (total + limit - 1) // limit})


@router.get("/{order_id}", response_model=schemas.OrderOut)
def get_order(
    order_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.user_id != current_user.id and current_user.role != models.UserRole.admin:
        raise HTTPException(status_code=403, detail="Access denied")
    return order


@router.post("/{order_id}/cancel")
def cancel_order(
    order_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    if order.status not in [models.OrderStatus.pending, models.OrderStatus.paid]:
        raise HTTPException(status_code=400, detail="Cannot cancel this order")

    # Restore stock
    for item in order.items:
        item.product.stock += item.quantity
        item.product.sold_count -= item.quantity

    # Refund wallet if paid
    if order.status == models.OrderStatus.paid and order.payment_method == "wallet":
        balance_before = current_user.wallet_balance
        current_user.wallet_balance += order.total_amount
        refund_tx = models.Transaction(
            user_id=current_user.id,
            order_id=order.id,
            type=models.TransactionType.refund,
            amount=order.total_amount,
            balance_before=balance_before,
            balance_after=current_user.wallet_balance,
            description=f"Refund for cancelled order {order.order_code}"
        )
        db.add(refund_tx)

        # Notification
        notif = models.Notification(
            user_id=current_user.id,
            type=models.NotificationType.order,
            title="Đơn hàng đã được hủy",
            message=f"Đơn hàng #{order.order_code} đã hủy. Số tiền {order.total_amount:,.0f}₫ đã được hoàn vào ví.",
            link=f"/orders/{order.id}"
        )
        db.add(notif)

    order.status = models.OrderStatus.cancelled
    db.commit()
    return {"message": "Order cancelled successfully"}


# ==================== ADMIN ORDER MANAGEMENT ====================
@router.get("/admin/all")
def admin_list_orders(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    query = db.query(models.Order)
    if status:
        query = query.filter(models.Order.status == status)
    if search:
        query = query.filter(
            models.Order.order_code.ilike(f"%{search}%") |
            models.Order.shipping_name.ilike(f"%{search}%") |
            models.Order.shipping_phone.ilike(f"%{search}%")
        )
    total = query.count()
    orders = query.order_by(models.Order.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
    return jsonable_encoder({"items": [schemas.OrderOut.model_validate(o) for o in orders], "total": total, "page": page, "pages": (total + limit - 1) // limit})


@router.put("/admin/{order_id}/status", response_model=schemas.OrderOut)
def update_order_status(
    order_id: int,
    data: schemas.OrderStatusUpdate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.status = data.status

    # Send notification to user
    status_msgs = {
        "processing": ("Đơn hàng đang xử lý", f"Đơn hàng #{order.order_code} đang được xử lý."),
        "shipped": ("Đơn hàng đang giao", f"Đơn hàng #{order.order_code} đang trên đường giao đến bạn!"),
        "delivered": ("Đơn hàng đã giao", f"Đơn hàng #{order.order_code} đã được giao thành công!"),
        "cancelled": ("Đơn hàng đã hủy", f"Đơn hàng #{order.order_code} đã bị hủy bởi quản trị viên."),
    }
    if data.status.value in status_msgs:
        title, message = status_msgs[data.status.value]
        notif = models.Notification(
            user_id=order.user_id,
            type=models.NotificationType.order,
            title=title,
            message=message,
            link=f"/orders/{order.id}"
        )
        db.add(notif)

    db.commit()
    db.refresh(order)
    return order
