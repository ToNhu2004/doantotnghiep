from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime
from app.models import UserRole, OrderStatus, TransactionType, CouponType, NotificationType


# ==================== AUTH SCHEMAS ====================
class UserRegister(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    phone: Optional[str] = None
    password: str

    @validator("username")
    def username_alphanumeric(cls, v):
        assert v.isalnum(), "Username must be alphanumeric"
        return v

    @validator("password")
    def password_min_length(cls, v):
        assert len(v) >= 6, "Password must be at least 6 characters"
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class ForgotPassword(BaseModel):
    email: EmailStr


class ResetPassword(BaseModel):
    token: str
    new_password: str

    @validator("new_password")
    def password_min_length(cls, v):
        assert len(v) >= 6, "Password must be at least 6 characters"
        return v


class ChangePassword(BaseModel):
    old_password: str
    new_password: str


class Token(BaseModel):
    access_token: str
    token_type: str
    user: "UserOut"


class TokenData(BaseModel):
    user_id: Optional[int] = None


# ==================== USER SCHEMAS ====================
class UserOut(BaseModel):
    id: int
    email: str
    username: str
    full_name: str
    phone: Optional[str]
    address: Optional[str]
    role: UserRole
    is_active: bool
    wallet_balance: float
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class WalletTopup(BaseModel):
    amount: float

    @validator("amount")
    def amount_positive(cls, v):
        assert v > 0, "Amount must be positive"
        return v


# ==================== CATEGORY SCHEMAS ====================
class CategoryCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    image_url: Optional[str] = None


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None


class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str]
    image_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== PRODUCT SCHEMAS ====================
class ProductCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    price: float
    original_price: Optional[float] = None
    stock: int = 0
    image_url: Optional[str] = None
    images: Optional[str] = None
    brand: Optional[str] = None
    specs: Optional[str] = None
    is_active: bool = True
    is_featured: bool = False
    category_id: Optional[int] = None

    @validator("price")
    def price_positive(cls, v):
        assert v > 0, "Price must be positive"
        return v


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    original_price: Optional[float] = None
    stock: Optional[int] = None
    image_url: Optional[str] = None
    images: Optional[str] = None
    brand: Optional[str] = None
    specs: Optional[str] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None
    category_id: Optional[int] = None


class ProductOut(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str]
    price: float
    original_price: Optional[float]
    stock: int
    sold_count: int
    image_url: Optional[str]
    images: Optional[str]
    brand: Optional[str]
    specs: Optional[str]
    is_active: bool
    is_featured: bool
    category_id: Optional[int]
    category: Optional[CategoryOut]
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== REVIEW SCHEMAS ====================
class ReviewCreate(BaseModel):
    product_id: int
    rating: int
    title: Optional[str] = None
    comment: Optional[str] = None

    @validator("rating")
    def rating_range(cls, v):
        assert 1 <= v <= 5, "Rating must be between 1 and 5"
        return v


class ReviewUpdate(BaseModel):
    rating: Optional[int] = None
    title: Optional[str] = None
    comment: Optional[str] = None


class ReviewOut(BaseModel):
    id: int
    user_id: int
    product_id: int
    rating: int
    title: Optional[str]
    comment: Optional[str]
    is_verified_purchase: bool
    created_at: datetime
    user: Optional[UserOut]

    class Config:
        from_attributes = True


# ==================== WISHLIST SCHEMAS ====================
class WishlistOut(BaseModel):
    id: int
    user_id: int
    product_id: int
    created_at: datetime
    product: Optional[ProductOut]

    class Config:
        from_attributes = True


# ==================== COUPON SCHEMAS ====================
class CouponCreate(BaseModel):
    code: str
    description: Optional[str] = None
    type: CouponType
    value: float
    min_order_amount: float = 0.0
    max_discount: Optional[float] = None
    usage_limit: Optional[int] = None
    is_active: bool = True
    expires_at: Optional[datetime] = None

    @validator("value")
    def value_positive(cls, v):
        assert v > 0, "Value must be positive"
        return v


class CouponUpdate(BaseModel):
    description: Optional[str] = None
    value: Optional[float] = None
    min_order_amount: Optional[float] = None
    max_discount: Optional[float] = None
    usage_limit: Optional[int] = None
    is_active: Optional[bool] = None
    expires_at: Optional[datetime] = None


class CouponOut(BaseModel):
    id: int
    code: str
    description: Optional[str]
    type: CouponType
    value: float
    min_order_amount: float
    max_discount: Optional[float]
    usage_limit: Optional[int]
    used_count: int
    is_active: bool
    expires_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


class CouponApply(BaseModel):
    code: str
    order_amount: float


class CouponApplyResult(BaseModel):
    valid: bool
    discount_amount: float
    message: str
    coupon: Optional[CouponOut] = None


# ==================== ORDER SCHEMAS ====================
class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int

    @validator("quantity")
    def quantity_positive(cls, v):
        assert v > 0, "Quantity must be positive"
        return v


class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    shipping_address: str
    shipping_phone: str
    shipping_name: str
    note: Optional[str] = None
    payment_method: str = "wallet"
    coupon_code: Optional[str] = None


class OrderItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float
    subtotal: float
    product: Optional[ProductOut]

    class Config:
        from_attributes = True


class OrderOut(BaseModel):
    id: int
    order_code: str
    user_id: int
    status: OrderStatus
    total_amount: float
    discount_amount: float
    coupon_code: Optional[str]
    shipping_address: str
    shipping_phone: str
    shipping_name: str
    note: Optional[str]
    payment_method: str
    created_at: datetime
    updated_at: Optional[datetime]
    items: List[OrderItemOut]
    user: Optional[UserOut]

    class Config:
        from_attributes = True


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


# ==================== TRANSACTION SCHEMAS ====================
class TransactionOut(BaseModel):
    id: int
    user_id: int
    order_id: Optional[int]
    type: TransactionType
    amount: float
    balance_before: float
    balance_after: float
    description: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== NOTIFICATION SCHEMAS ====================
class NotificationCreate(BaseModel):
    user_id: int
    type: NotificationType = NotificationType.system
    title: str
    message: str
    link: Optional[str] = None


class NotificationOut(BaseModel):
    id: int
    user_id: int
    type: NotificationType
    title: str
    message: str
    is_read: bool
    link: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== BANNER SCHEMAS ====================
class BannerCreate(BaseModel):
    title: str
    subtitle: Optional[str] = None
    image_url: str
    link: Optional[str] = None
    sort_order: int = 0
    is_active: bool = True


class BannerOut(BaseModel):
    id: int
    title: str
    subtitle: Optional[str]
    image_url: str
    link: Optional[str]
    sort_order: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== CHAT SCHEMAS ====================
class ChatMessage(BaseModel):
    message: str
    history: Optional[List[dict]] = []


class ChatResponse(BaseModel):
    reply: str


# ==================== STATS SCHEMAS ====================
class RevenueStats(BaseModel):
    total_revenue: float
    total_orders: int
    total_users: int
    total_products: int
    orders_by_status: dict
    revenue_by_month: List[dict]
    top_products: List[dict]


# ==================== SUPPORT CHAT SCHEMAS ====================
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
    last_message: Optional[str] = None
    last_message_at: Optional[datetime] = None


class ConversationStatusUpdate(BaseModel):
    status: str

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


Token.model_rebuild()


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
        if v:
            assert len(v) <= 500, 'Note max 500 characters'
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
        if v:
            assert len(v) <= 500, 'Admin note max 500 characters'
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
