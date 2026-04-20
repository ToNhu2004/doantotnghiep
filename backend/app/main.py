from fastapi import FastAPI, WebSocket, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import os
from app.database import engine, get_db
from app import models
from app.config import settings
from app.routers import auth, products, orders, wallet, chat, admin, reviews, wishlist, coupons, notifications, banners, support_chat
from app.routers.support_chat import manager, websocket_support_endpoint

# Create DB tables
models.Base.metadata.create_all(bind=engine)

# Create uploads directory
os.makedirs("uploads", exist_ok=True)

app = FastAPI(
    title="GearShop API",
    description="E-commerce API for tech products - Inspired by GearVN",
    version="2.0.0"
)

# CORS — cho phép tất cả origin trong mạng LAN (192.168.x.x, 10.x.x.x, v.v.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,   # phải False khi allow_origins="*"
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files for uploads
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Routers
app.include_router(auth.router, prefix="/api")
app.include_router(products.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(wallet.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(reviews.router, prefix="/api")
app.include_router(wishlist.router, prefix="/api")
app.include_router(coupons.router, prefix="/api")
app.include_router(notifications.router, prefix="/api")
app.include_router(banners.router, prefix="/api")
app.include_router(support_chat.router, prefix="/api")


@app.websocket("/ws/support")
async def websocket_support(
    websocket: WebSocket,
    token: str = Query(...),
    db: Session = Depends(get_db),
):
    await websocket_support_endpoint(websocket, token, db)


@app.get("/")
def root():
    return {
        "message": "GearShop API is running!",
        "docs": "/docs",
        "redoc": "/redoc"
    }


@app.get("/health")
def health():
    return {"status": "ok"}
