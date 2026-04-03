from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas
from app.auth import get_optional_user
from app.config import settings
import json

router = APIRouter(prefix="/chat", tags=["Chat"])

# Simple rule-based chatbot (no OpenAI required)
PRODUCT_KEYWORDS = {
    "laptop": ["laptop", "máy tính xách tay", "notebook"],
    "pc": ["pc", "máy tính bàn", "desktop", "máy bộ"],
    "cpu": ["cpu", "vi xử lý", "processor", "chip"],
    "gpu": ["gpu", "card màn hình", "vga", "card đồ họa", "rtx", "rx"],
    "ram": ["ram", "bộ nhớ"],
    "ssd": ["ssd", "ổ cứng", "storage", "lưu trữ"],
    "monitor": ["màn hình", "monitor", "display"],
    "keyboard": ["bàn phím", "keyboard"],
    "mouse": ["chuột", "mouse"],
    "headset": ["tai nghe", "headset", "headphone"],
    "chair": ["ghế", "chair"],
}

RESPONSES = {
    "greeting": [
        "Xin chào! Mình là trợ lý tư vấn của GearVN. Mình có thể giúp bạn tìm sản phẩm phù hợp. Bạn đang cần tư vấn về sản phẩm gì?",
        "Chào bạn! Tôi là chatbot tư vấn. Tôi có thể giúp bạn tìm laptop, PC, linh kiện máy tính và phụ kiện gaming. Bạn cần tìm gì?"
    ],
    "price": "Bạn có thể cho mình biết ngân sách của bạn không? Ví dụ: dưới 10 triệu, 15-20 triệu, hay trên 30 triệu?",
    "laptop": "🖥️ **Laptop** tại GearVN:\n- Chúng tôi có đầy đủ các dòng: Gaming, Văn phòng, Đồ họa\n- Thương hiệu: ASUS, MSI, Acer, Dell, HP, Lenovo\n- Giá từ 8 triệu đến hơn 50 triệu\nBạn dùng laptop để làm gì? (gaming, văn phòng, đồ họa)",
    "pc": "🖥️ **PC Desktop** tại GearVN:\n- PC Gaming, Workstation, PC văn phòng\n- Có thể tùy chỉnh cấu hình theo yêu cầu\n- Bảo hành chính hãng\nBạn cần PC cho mục đích gì?",
    "gpu": "🎮 **Card màn hình (GPU)**:\n- NVIDIA RTX 4090, 4080, 4070, 4060...\n- AMD RX 7900, 7800, 7600...\n- Phù hợp gaming 4K, 1440p, 1080p\nBạn cần card cho mục đích gaming hay đồ họa?",
    "cpu": "⚙️ **CPU** phổ biến:\n- Intel Core i9/i7/i5 Gen 13/14\n- AMD Ryzen 9/7/5 Series 7000\nBạn đang build PC hay nâng cấp?",
    "ram": "💾 **RAM** tại GearVN:\n- DDR4, DDR5\n- 8GB, 16GB, 32GB, 64GB\n- Thương hiệu: Kingston, Corsair, G.Skill\nBạn cần RAM bao nhiêu GB?",
    "ssd": "💿 **SSD/Ổ cứng**:\n- NVMe PCIe 4.0, PCIe 3.0\n- SATA SSD, HDD\n- Dung lượng từ 256GB đến 4TB\nBạn cần dung lượng bao nhiêu?",
    "monitor": "🖥️ **Màn hình**:\n- Gaming 144Hz, 165Hz, 240Hz\n- 24\", 27\", 32\", ultrawide\n- 1080p, 1440p, 4K\nBạn dùng cho gaming hay làm việc?",
    "keyboard": "⌨️ **Bàn phím**:\n- Cơ học (mechanical), Membrane\n- Switch: Red, Brown, Blue, Yellow\n- Thương hiệu: Corsair, Logitech, Keychron, Leopold",
    "mouse": "🖱️ **Chuột gaming/văn phòng**:\n- Logitech G series, Razer, SteelSeries\n- Không dây, có dây\n- DPI từ 400 đến 25,600",
    "headset": "🎧 **Tai nghe**:\n- Gaming: HyperX, Logitech, Razer\n- Studio: Sony, Audio-Technica\n- True Wireless, Over-ear, In-ear",
    "default": "Tôi có thể tư vấn về:\n- 💻 Laptop (gaming, văn phòng, đồ họa)\n- 🖥️ PC Desktop\n- ⚙️ Linh kiện (CPU, GPU, RAM, SSD)\n- 🖥️ Màn hình\n- ⌨️ Bàn phím, 🖱️ Chuột\n- 🎧 Tai nghe\n\nBạn muốn tư vấn về sản phẩm nào?"
}


def get_bot_response(message: str, db: Session) -> str:
    msg_lower = message.lower()

    # Greeting
    greetings = ["xin chào", "chào", "hello", "hi", "hey", "alo"]
    if any(g in msg_lower for g in greetings):
        return RESPONSES["greeting"][0]

    # Price/budget
    if any(w in msg_lower for w in ["giá", "bao nhiêu", "ngân sách", "tiền", "rẻ", "đắt", "budget"]):
        return RESPONSES["price"]

    # Product-specific
    for category, keywords in PRODUCT_KEYWORDS.items():
        if any(kw in msg_lower for kw in keywords):
            if category in RESPONSES:
                resp = RESPONSES[category]
                # Also search DB for real products
                products = db.query(models.Product).filter(
                    models.Product.name.ilike(f"%{keywords[0]}%"),
                    models.Product.is_active == True
                ).limit(3).all()

                if products:
                    product_list = "\n".join([
                        f"• [{p.name}] - {p.price:,.0f} VND" for p in products
                    ])
                    return f"{resp}\n\n**Sản phẩm gợi ý:**\n{product_list}"
                return resp

    # Warranty
    if any(w in msg_lower for w in ["bảo hành", "warranty"]):
        return "🛡️ **Chính sách bảo hành GearVN:**\n- Bảo hành chính hãng 12-36 tháng\n- Hỗ trợ 1-1 trong 15 ngày\n- Bảo hành tại cửa hàng toàn quốc"

    # Shipping
    if any(w in msg_lower for w in ["giao hàng", "ship", "vận chuyển", "nhận hàng"]):
        return "🚚 **Giao hàng:**\n- Hà Nội & TP.HCM: giao trong ngày\n- Tỉnh thành khác: 2-5 ngày\n- Miễn phí ship đơn hàng trên 500K\n- Đối tác: Giao Hàng Nhanh, VTP"

    # Payment
    if any(w in msg_lower for w in ["thanh toán", "payment", "trả góp", "installment"]):
        return "💳 **Phương thức thanh toán:**\n- Ví điện tử GearVN\n- Trả góp 0% lãi suất\n- COD (thu tiền khi nhận hàng)\n- Chuyển khoản ngân hàng"

    return RESPONSES["default"]


@router.post("", response_model=schemas.ChatResponse)
def chat(
    data: schemas.ChatMessage,
    db: Session = Depends(get_db),
    current_user=Depends(get_optional_user)
):
    reply = get_bot_response(data.message, db)
    return {"reply": reply}
