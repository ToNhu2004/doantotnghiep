"""
Seed script for GearShop database.
Run: cd backend && python seed.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine
from app import models
from app.auth import get_password_hash

models.Base.metadata.create_all(bind=engine)

db = SessionLocal()

def clear_data():
    db.query(models.Notification).delete()
    db.query(models.Wishlist).delete()
    db.query(models.Review).delete()
    db.query(models.Transaction).delete()
    db.query(models.OrderItem).delete()
    db.query(models.Order).delete()
    db.query(models.Coupon).delete()
    db.query(models.Banner).delete()
    db.query(models.Product).delete()
    db.query(models.Category).delete()
    db.query(models.User).delete()
    db.commit()
    print("✓ Cleared existing data")

def seed_users():
    users = [
        models.User(
            email="admin@gearshop.vn",
            username="admin",
            full_name="Quản Trị Viên",
            phone="0901234567",
            address="557 Điện Biên Phủ, Q.Bình Thạnh, TP.HCM",
            hashed_password=get_password_hash("admin123"),
            role=models.UserRole.admin,
            wallet_balance=100000000.0,
            is_active=True
        ),
        models.User(
            email="user@gearshop.vn",
            username="testuser",
            full_name="Nguyễn Văn Test",
            phone="0912345678",
            address="123 Nguyễn Trãi, Q.1, TP.HCM",
            hashed_password=get_password_hash("user123"),
            role=models.UserRole.user,
            wallet_balance=50000000.0,
            is_active=True
        ),
        models.User(
            email="demo@gearshop.vn",
            username="demo",
            full_name="Demo User",
            phone="0923456789",
            address="456 Lê Văn Sỹ, Q.3, TP.HCM",
            hashed_password=get_password_hash("demo123"),
            role=models.UserRole.user,
            wallet_balance=10000000.0,
            is_active=True
        ),
    ]
    db.add_all(users)
    db.commit()
    print(f"✓ Created {len(users)} users")
    return users

def seed_categories():
    cats = [
        models.Category(name="Laptop Gaming", slug="laptop-gaming", description="Laptop gaming hiệu suất cao", image_url="https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=100&h=100&fit=crop"),
        models.Category(name="Laptop Văn Phòng", slug="laptop-van-phong", description="Laptop mỏng nhẹ cho công việc", image_url="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=100&h=100&fit=crop"),
        models.Category(name="PC Gaming", slug="pc-gaming", description="Máy tính để bàn gaming", image_url="https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=100&h=100&fit=crop"),
        models.Category(name="Card Màn Hình", slug="card-man-hinh", description="GPU - Card đồ họa", image_url="https://images.unsplash.com/photo-1591488320449-011701bb6704?w=100&h=100&fit=crop"),
        models.Category(name="CPU - Bộ Vi Xử Lý", slug="cpu", description="Bộ xử lý Intel và AMD", image_url="https://images.unsplash.com/photo-1555617981-dac3772e4783?w=100&h=100&fit=crop"),
        models.Category(name="RAM", slug="ram", description="RAM DDR4/DDR5", image_url="https://images.unsplash.com/photo-1562976540-1502c2145186?w=100&h=100&fit=crop"),
        models.Category(name="Ổ Cứng SSD", slug="o-cung-ssd", description="SSD NVMe và SATA", image_url="https://images.unsplash.com/photo-1597852074816-d933c7d2b988?w=100&h=100&fit=crop"),
        models.Category(name="Màn Hình", slug="man-hinh", description="Màn hình gaming và văn phòng", image_url="https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=100&h=100&fit=crop"),
        models.Category(name="Bàn Phím", slug="ban-phim", description="Bàn phím cơ gaming", image_url="https://images.unsplash.com/photo-1595225476474-87563907a212?w=100&h=100&fit=crop"),
        models.Category(name="Chuột Gaming", slug="chuot", description="Chuột gaming chuyên nghiệp", image_url="https://images.unsplash.com/photo-1527814050087-3793815479db?w=100&h=100&fit=crop"),
        models.Category(name="Tai Nghe", slug="tai-nghe", description="Tai nghe gaming và âm nhạc", image_url="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop"),
        models.Category(name="Ghế Gaming", slug="ghe-gaming", description="Ghế gaming ergonomic", image_url="https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=100&h=100&fit=crop"),
        models.Category(name="Mainboard", slug="mainboard", description="Bo mạch chủ gaming", image_url="https://images.unsplash.com/photo-1518770660439-4636190af475?w=100&h=100&fit=crop"),
        models.Category(name="Nguồn PSU", slug="nguon-psu", description="Nguồn máy tính 80+ Gold/Platinum", image_url="https://images.unsplash.com/photo-1555617981-dac3772e4783?w=100&h=100&fit=crop"),
        models.Category(name="Tản Nhiệt", slug="tan-nhiet", description="Tản nhiệt khí và tản nhiệt nước", image_url="https://images.unsplash.com/photo-1591488320449-011701bb6704?w=100&h=100&fit=crop"),
        models.Category(name="Case Thùng Máy", slug="case-thung-may", description="Vỏ case gaming ATX", image_url="https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=100&h=100&fit=crop"),
        models.Category(name="Loa Máy Tính", slug="loa", description="Loa bluetooth và loa có dây", image_url="https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=100&h=100&fit=crop"),
        models.Category(name="Webcam", slug="webcam", description="Webcam HD và 4K", image_url="https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=100&h=100&fit=crop"),
    ]
    db.add_all(cats)
    db.commit()
    print(f"✓ Created {len(cats)} categories")
    # return dict for easy lookup
    return {c.slug: c for c in db.query(models.Category).all()}

def seed_products(cats):
    import json
    products = [
        # ===== LAPTOP GAMING =====
        models.Product(
            name="ASUS ROG Strix G16 2024 i9-14900HX RTX 4070",
            slug="asus-rog-strix-g16-2024-i9-rtx4070",
            description="Laptop gaming đỉnh cao với Core i9-14900HX, RTX 4070 8GB, RAM 32GB DDR5, SSD 1TB NVMe. Màn hình 16 inch QHD+ 240Hz. Thiết kế ROG cực kỳ ấn tượng với đèn RGB Aura Sync.",
            price=45990000, original_price=52000000, stock=15, sold_count=87,
            brand="ASUS ROG", is_featured=True, is_active=True,
            category_id=cats["laptop-gaming"].id,
            image_url="https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&h=500&fit=crop",
            specs=json.dumps({"CPU": "Intel Core i9-14900HX", "GPU": "NVIDIA RTX 4070 8GB", "RAM": "32GB DDR5 4800MHz", "SSD": "1TB NVMe PCIe 4.0", "Màn hình": "16\" QHD+ 2560x1600 240Hz", "Pin": "90Wh", "OS": "Windows 11 Home"})
        ),
        models.Product(
            name="MSI Titan GT77 HX i9-13980HX RTX 4090",
            slug="msi-titan-gt77-hx-i9-rtx4090",
            description="Siêu laptop gaming MSI Titan với Core i9-13980HX, RTX 4090 16GB, RAM 64GB DDR5, SSD 4TB. Màn hình 17.3\" 4K Mini LED 144Hz. Đỉnh cao hiệu năng gaming.",
            price=89990000, original_price=99000000, stock=5, sold_count=23,
            brand="MSI", is_featured=True, is_active=True,
            category_id=cats["laptop-gaming"].id,
            image_url="https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&h=500&fit=crop",
            specs=json.dumps({"CPU": "Intel Core i9-13980HX", "GPU": "NVIDIA RTX 4090 16GB", "RAM": "64GB DDR5", "SSD": "4TB NVMe", "Màn hình": "17.3\" 4K 144Hz Mini LED"})
        ),
        models.Product(
            name="Lenovo LOQ 15 2024 i5-13420H RTX 4060",
            slug="lenovo-loq-15-2024-i5-rtx4060",
            description="Laptop gaming tầm trung giá tốt Lenovo LOQ với Core i5-13420H, RTX 4060 8GB, RAM 16GB DDR5, SSD 512GB. Màn hình 15.6\" FHD 144Hz. Lựa chọn tối ưu cho game thủ.",
            price=22990000, original_price=27000000, stock=30, sold_count=215,
            brand="Lenovo", is_featured=True, is_active=True,
            category_id=cats["laptop-gaming"].id,
            image_url="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop",
            specs=json.dumps({"CPU": "Intel Core i5-13420H", "GPU": "NVIDIA RTX 4060 8GB", "RAM": "16GB DDR5", "SSD": "512GB NVMe", "Màn hình": "15.6\" FHD 144Hz IPS"})
        ),
        models.Product(
            name="Acer Nitro 5 Tiger R5-7535HS RTX 4050",
            slug="acer-nitro-5-tiger-r5-rtx4050",
            description="Laptop gaming tầm trung Acer Nitro 5 với Ryzen 5 7535HS, RTX 4050 6GB, RAM 16GB DDR5, SSD 512GB. Màn hình 15.6\" FHD 165Hz.",
            price=18990000, original_price=22000000, stock=25, sold_count=178,
            brand="Acer", is_featured=False, is_active=True,
            category_id=cats["laptop-gaming"].id,
            image_url="https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&h=500&fit=crop",
            specs=json.dumps({"CPU": "AMD Ryzen 5 7535HS", "GPU": "NVIDIA RTX 4050 6GB", "RAM": "16GB DDR5", "SSD": "512GB NVMe"})
        ),
        models.Product(
            name="Gigabyte AORUS 16X 2024 i7-14650HX RTX 4070",
            slug="gigabyte-aorus-16x-2024-i7-rtx4070",
            description="Laptop gaming AORUS 16X với i7-14650HX, RTX 4070 8GB, RAM 32GB DDR5, SSD 1TB. Màn hình OLED 16\" 2K 165Hz.",
            price=38990000, original_price=44000000, stock=12, sold_count=65,
            brand="Gigabyte", is_featured=True, is_active=True,
            category_id=cats["laptop-gaming"].id,
            image_url="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop",
            specs=json.dumps({"CPU": "Intel Core i7-14650HX", "GPU": "NVIDIA RTX 4070 8GB", "RAM": "32GB DDR5", "SSD": "1TB NVMe PCIe 4.0", "Màn hình": "16\" OLED 2K 165Hz"})
        ),
        # ===== LAPTOP VAN PHONG =====
        models.Product(
            name="Apple MacBook Pro 14\" M3 Pro 18GB",
            slug="apple-macbook-pro-14-m3-pro",
            description="MacBook Pro 14\" với chip M3 Pro, RAM 18GB, SSD 512GB. Màn hình Liquid Retina XDR 120Hz. Thiết kế mỏng nhẹ cao cấp. Hiệu suất vượt trội cho công việc sáng tạo.",
            price=52990000, original_price=58000000, stock=20, sold_count=145,
            brand="Apple", is_featured=True, is_active=True,
            category_id=cats["laptop-van-phong"].id,
            image_url="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=500&fit=crop",
            specs=json.dumps({"CPU": "Apple M3 Pro 11-core", "RAM": "18GB Unified Memory", "SSD": "512GB NVMe", "Màn hình": "14.2\" Liquid Retina XDR 120Hz", "Pin": "70Wh up to 18h"})
        ),
        models.Product(
            name="Dell XPS 13 Plus i7-1360P 32GB OLED",
            slug="dell-xps-13-plus-i7-oled",
            description="Dell XPS 13 Plus với i7-1360P, RAM 32GB LPDDR5, SSD 1TB. Màn hình OLED 13.4\" 3.5K 60Hz. Siêu mỏng nhẹ chỉ 1.24kg.",
            price=42990000, original_price=48000000, stock=18, sold_count=92,
            brand="Dell", is_featured=True, is_active=True,
            category_id=cats["laptop-van-phong"].id,
            image_url="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop",
            specs=json.dumps({"CPU": "Intel Core i7-1360P", "RAM": "32GB LPDDR5", "SSD": "1TB NVMe", "Màn hình": "13.4\" OLED 3.5K 60Hz", "Trọng lượng": "1.24kg"})
        ),
        models.Product(
            name="ASUS ZenBook 14X OLED i5-1340P 16GB",
            slug="asus-zenbook-14x-oled-i5",
            description="ZenBook 14X OLED với i5-1340P, RAM 16GB, SSD 512GB. Màn hình OLED 2.8K 90Hz. Trọng lượng 1.4kg, pin 75Wh. Tuyệt vời cho văn phòng.",
            price=24990000, original_price=29000000, stock=22, sold_count=163,
            brand="ASUS", is_featured=False, is_active=True,
            category_id=cats["laptop-van-phong"].id,
            image_url="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=500&fit=crop",
            specs=json.dumps({"CPU": "Intel Core i5-1340P", "RAM": "16GB LPDDR5", "SSD": "512GB NVMe", "Màn hình": "14\" OLED 2.8K 90Hz"})
        ),
        # ===== CARD MAN HINH =====
        models.Product(
            name="ASUS ROG STRIX RTX 4090 OC 24GB",
            slug="asus-rog-strix-rtx-4090-oc",
            description="Card màn hình ASUS ROG STRIX RTX 4090 OC 24GB GDDR6X. Hiệu năng gaming đỉnh cao nhất hiện tại. 3 quạt Axial-tech, hệ thống tản nhiệt DirectCU V vượt trội.",
            price=52990000, original_price=59000000, stock=8, sold_count=34,
            brand="ASUS ROG", is_featured=True, is_active=True,
            category_id=cats["card-man-hinh"].id,
            image_url="https://images.unsplash.com/photo-1591488320449-011701bb6704?w=500&h=500&fit=crop",
            specs=json.dumps({"GPU": "NVIDIA RTX 4090", "VRAM": "24GB GDDR6X", "Core Clock": "2640MHz OC", "TDP": "450W", "Cổng": "3x DP 1.4a, 1x HDMI 2.1"})
        ),
        models.Product(
            name="MSI Gaming X Trio RTX 4080 SUPER 16GB",
            slug="msi-gaming-x-trio-rtx-4080-super",
            description="RTX 4080 SUPER 16GB GDDR6X với thiết kế TRIPLE FROZR 9. Hiệu năng 4K gaming cực kỳ mạnh mẽ. Hệ thống RGB Mystic Light Sync.",
            price=28990000, original_price=32000000, stock=15, sold_count=67,
            brand="MSI", is_featured=True, is_active=True,
            category_id=cats["card-man-hinh"].id,
            image_url="https://images.unsplash.com/photo-1591488320449-011701bb6704?w=500&h=500&fit=crop",
            specs=json.dumps({"GPU": "NVIDIA RTX 4080 SUPER", "VRAM": "16GB GDDR6X", "Core Clock": "2610MHz", "TDP": "320W"})
        ),
        models.Product(
            name="Sapphire PULSE RX 7900 XTX 24GB",
            slug="sapphire-pulse-rx-7900-xtx",
            description="AMD RX 7900 XTX 24GB GDDR6 với thiết kế 3 quạt Sapphire PULSE. Hiệu năng 4K AAA tuyệt vời, hỗ trợ FSR 3.",
            price=24990000, original_price=28000000, stock=10, sold_count=45,
            brand="Sapphire", is_featured=False, is_active=True,
            category_id=cats["card-man-hinh"].id,
            image_url="https://images.unsplash.com/photo-1591488320449-011701bb6704?w=500&h=500&fit=crop",
            specs=json.dumps({"GPU": "AMD RX 7900 XTX", "VRAM": "24GB GDDR6", "TDP": "355W"})
        ),
        models.Product(
            name="ASUS TUF Gaming RTX 4060 Ti OC 8GB",
            slug="asus-tuf-gaming-rtx-4060-ti-oc",
            description="RTX 4060 Ti 8GB GDDR6 - Lựa chọn tốt nhất cho 1080p/1440p gaming. 3 quạt Axial-tech, hỗ trợ DLSS 3 Frame Generation.",
            price=9990000, original_price=12000000, stock=40, sold_count=234,
            brand="ASUS", is_featured=True, is_active=True,
            category_id=cats["card-man-hinh"].id,
            image_url="https://images.unsplash.com/photo-1591488320449-011701bb6704?w=500&h=500&fit=crop",
            specs=json.dumps({"GPU": "NVIDIA RTX 4060 Ti", "VRAM": "8GB GDDR6", "Core Clock": "2640MHz OC", "TDP": "165W"})
        ),
        models.Product(
            name="Gigabyte RX 7600 Gaming OC 8GB",
            slug="gigabyte-rx-7600-gaming-oc",
            description="AMD RX 7600 8GB GDDR6 - Card gaming tầm trung giá rẻ. Hiệu năng 1080p gaming xuất sắc với mức giá phải chăng.",
            price=5490000, original_price=6500000, stock=50, sold_count=312,
            brand="Gigabyte", is_featured=False, is_active=True,
            category_id=cats["card-man-hinh"].id,
            image_url="https://images.unsplash.com/photo-1591488320449-011701bb6704?w=500&h=500&fit=crop",
            specs=json.dumps({"GPU": "AMD RX 7600", "VRAM": "8GB GDDR6", "TDP": "165W"})
        ),
        # ===== CPU =====
        models.Product(
            name="Intel Core i9-14900KF 3.2GHz Raptor Lake",
            slug="intel-core-i9-14900kf",
            description="CPU Intel Core i9-14900KF - 24 nhân (8P+16E), 32 luồng, xung nhịp lên tới 6.0GHz. Không có GPU tích hợp, tối ưu cho gaming và workstation.",
            price=12990000, original_price=15000000, stock=20, sold_count=89,
            brand="Intel", is_featured=True, is_active=True,
            category_id=cats["cpu"].id,
            image_url="https://images.unsplash.com/photo-1555617981-dac3772e4783?w=500&h=500&fit=crop",
            specs=json.dumps({"Socket": "LGA 1700", "Nhân/Luồng": "24C/32T", "Base Clock": "3.2GHz", "Boost Clock": "6.0GHz", "TDP": "125W", "Cache": "36MB L3"})
        ),
        models.Product(
            name="AMD Ryzen 9 7950X3D 4.2GHz AM5",
            slug="amd-ryzen-9-7950x3d",
            description="CPU AMD Ryzen 9 7950X3D với 3D V-Cache - 16 nhân 32 luồng, xung nhịp boost 5.7GHz. Tốt nhất cho cả gaming lẫn sáng tạo nội dung.",
            price=18990000, original_price=22000000, stock=12, sold_count=54,
            brand="AMD", is_featured=True, is_active=True,
            category_id=cats["cpu"].id,
            image_url="https://images.unsplash.com/photo-1555617981-dac3772e4783?w=500&h=500&fit=crop",
            specs=json.dumps({"Socket": "AM5", "Nhân/Luồng": "16C/32T", "Base Clock": "4.2GHz", "Boost Clock": "5.7GHz", "TDP": "120W", "Cache": "128MB L3 3D V-Cache"})
        ),
        models.Product(
            name="Intel Core i5-13600KF 3.5GHz Raptor Lake",
            slug="intel-core-i5-13600kf",
            description="CPU Intel Core i5-13600KF - 14 nhân (6P+8E), 20 luồng, xung nhịp lên tới 5.1GHz. Lựa chọn tốt nhất trong tầm giá cho gaming.",
            price=6990000, original_price=8500000, stock=35, sold_count=187,
            brand="Intel", is_featured=False, is_active=True,
            category_id=cats["cpu"].id,
            image_url="https://images.unsplash.com/photo-1555617981-dac3772e4783?w=500&h=500&fit=crop",
            specs=json.dumps({"Socket": "LGA 1700", "Nhân/Luồng": "14C/20T", "Base Clock": "3.5GHz", "Boost Clock": "5.1GHz", "TDP": "125W"})
        ),
        # ===== RAM =====
        models.Product(
            name="Kingston Fury Beast DDR5 32GB 6000MHz RGB",
            slug="kingston-fury-beast-ddr5-32gb-6000",
            description="RAM DDR5 32GB (2x16GB) 6000MHz CL36 RGB. Tương thích XMP 3.0. Tản nhiệt nhôm cao cấp. Lý tưởng cho Intel 12/13/14th Gen và AMD AM5.",
            price=2890000, original_price=3500000, stock=60, sold_count=423,
            brand="Kingston", is_featured=False, is_active=True,
            category_id=cats["ram"].id,
            image_url="https://images.unsplash.com/photo-1562976540-1502c2145186?w=500&h=500&fit=crop",
            specs=json.dumps({"Loại": "DDR5", "Dung lượng": "32GB (2x16GB)", "Tốc độ": "6000MHz", "Latency": "CL36", "Điện áp": "1.35V"})
        ),
        models.Product(
            name="G.Skill Trident Z5 RGB DDR5 64GB 6400MHz",
            slug="gskill-trident-z5-rgb-ddr5-64gb",
            description="RAM DDR5 64GB (2x32GB) 6400MHz CL32 RGB cao cấp nhất. XMP 3.0, EXPO. Tản nhiệt nhôm CNC với đèn RGB Aurora Sync.",
            price=5490000, original_price=6500000, stock=25, sold_count=98,
            brand="G.Skill", is_featured=True, is_active=True,
            category_id=cats["ram"].id,
            image_url="https://images.unsplash.com/photo-1562976540-1502c2145186?w=500&h=500&fit=crop",
            specs=json.dumps({"Loại": "DDR5", "Dung lượng": "64GB (2x32GB)", "Tốc độ": "6400MHz", "Latency": "CL32"})
        ),
        models.Product(
            name="Corsair Vengeance DDR4 16GB 3200MHz",
            slug="corsair-vengeance-ddr4-16gb-3200",
            description="RAM DDR4 16GB (2x8GB) 3200MHz CL16. Thiết kế tản nhiệt thấp hồ sơ, phù hợp với tất cả mainboard DDR4.",
            price=890000, original_price=1200000, stock=80, sold_count=567,
            brand="Corsair", is_featured=False, is_active=True,
            category_id=cats["ram"].id,
            image_url="https://images.unsplash.com/photo-1562976540-1502c2145186?w=500&h=500&fit=crop",
            specs=json.dumps({"Loại": "DDR4", "Dung lượng": "16GB (2x8GB)", "Tốc độ": "3200MHz", "Latency": "CL16"})
        ),
        # ===== SSD =====
        models.Product(
            name="Samsung 990 Pro NVMe M.2 2TB PCIe 4.0",
            slug="samsung-990-pro-nvme-2tb",
            description="SSD Samsung 990 Pro 2TB PCIe 4.0 x4 M.2 2280. Tốc độ đọc 7450MB/s, ghi 6900MB/s. Bảo hành 5 năm. Lý tưởng cho PS5 và PC gaming.",
            price=3490000, original_price=4200000, stock=45, sold_count=378,
            brand="Samsung", is_featured=True, is_active=True,
            category_id=cats["o-cung-ssd"].id,
            image_url="https://images.unsplash.com/photo-1597852074816-d933c7d2b988?w=500&h=500&fit=crop",
            specs=json.dumps({"Giao tiếp": "PCIe 4.0 x4 NVMe M.2", "Dung lượng": "2TB", "Đọc": "7450MB/s", "Ghi": "6900MB/s", "Bảo hành": "5 năm"})
        ),
        models.Product(
            name="WD Black SN850X NVMe 1TB PCIe 4.0",
            slug="wd-black-sn850x-nvme-1tb",
            description="SSD WD Black SN850X 1TB PCIe 4.0, tốc độ đọc 7300MB/s. Hỗ trợ PS5 nâng cấp. Có phiên bản với tản nhiệt heatsink.",
            price=2290000, original_price=2800000, stock=55, sold_count=445,
            brand="WD", is_featured=False, is_active=True,
            category_id=cats["o-cung-ssd"].id,
            image_url="https://images.unsplash.com/photo-1597852074816-d933c7d2b988?w=500&h=500&fit=crop",
            specs=json.dumps({"Giao tiếp": "PCIe 4.0 x4 NVMe M.2", "Dung lượng": "1TB", "Đọc": "7300MB/s", "Ghi": "6600MB/s"})
        ),
        models.Product(
            name="Crucial T705 NVMe 2TB PCIe 5.0",
            slug="crucial-t705-nvme-2tb-pcie5",
            description="SSD PCIe 5.0 đầu tiên! Crucial T705 2TB với tốc độ đọc lên tới 14500MB/s. Chuẩn M.2 2280, tương thích Intel 700 series và AMD X670E.",
            price=5990000, original_price=7000000, stock=20, sold_count=89,
            brand="Crucial", is_featured=True, is_active=True,
            category_id=cats["o-cung-ssd"].id,
            image_url="https://images.unsplash.com/photo-1597852074816-d933c7d2b988?w=500&h=500&fit=crop",
            specs=json.dumps({"Giao tiếp": "PCIe 5.0 x4 NVMe M.2", "Dung lượng": "2TB", "Đọc": "14500MB/s", "Ghi": "12700MB/s"})
        ),
        # ===== MAN HINH =====
        models.Product(
            name="ASUS ROG Swift OLED PG27AQDP 27\" 2K 240Hz",
            slug="asus-rog-swift-oled-pg27aqdp",
            description="Màn hình OLED gaming 27\" 2K 240Hz với thời gian phản hồi 0.03ms. Độ phủ 99% DCI-P3, HDR True Black 400. Cổng HDMI 2.1, DP 1.4.",
            price=16990000, original_price=20000000, stock=15, sold_count=67,
            brand="ASUS ROG", is_featured=True, is_active=True,
            category_id=cats["man-hinh"].id,
            image_url="https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&h=500&fit=crop",
            specs=json.dumps({"Kích thước": "27 inch", "Độ phân giải": "2560x1440 (2K QHD)", "Tần số": "240Hz", "Tấm nền": "OLED", "Phản hồi": "0.03ms GTG"})
        ),
        models.Product(
            name="LG UltraGear 27GP850-B 27\" QHD 180Hz Nano IPS",
            slug="lg-ultragear-27gp850-b",
            description="Màn hình gaming LG 27\" QHD 180Hz Nano IPS. Thời gian phản hồi 1ms GtG. NVIDIA G-Sync Compatible, AMD FreeSync Premium.",
            price=7990000, original_price=9500000, stock=30, sold_count=234,
            brand="LG", is_featured=True, is_active=True,
            category_id=cats["man-hinh"].id,
            image_url="https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&h=500&fit=crop",
            specs=json.dumps({"Kích thước": "27 inch", "Độ phân giải": "2560x1440 QHD", "Tần số": "180Hz", "Tấm nền": "Nano IPS", "Phản hồi": "1ms GtG"})
        ),
        models.Product(
            name="Samsung Odyssey G7 32\" 4K 165Hz VA",
            slug="samsung-odyssey-g7-32-4k",
            description="Màn hình 32\" 4K 165Hz VA với độ cong 1000R. QLED 600 nits, HDR600. G-Sync Ultimate Compatible.",
            price=12990000, original_price=15000000, stock=20, sold_count=123,
            brand="Samsung", is_featured=False, is_active=True,
            category_id=cats["man-hinh"].id,
            image_url="https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&h=500&fit=crop",
            specs=json.dumps({"Kích thước": "32 inch", "Độ phân giải": "3840x2160 4K", "Tần số": "165Hz", "Tấm nền": "VA QLED", "HDR": "HDR600"})
        ),
        # ===== BAN PHIM =====
        models.Product(
            name="Keychron Q1 Pro Gasket TKL Wireless",
            slug="keychron-q1-pro-gasket-wireless",
            description="Bàn phím cơ Keychron Q1 Pro 75% wireless. Gasket mount, nhôm CNC, switch Gateron G Pro Red. RGB backlight. Kết nối Bluetooth 5.1 và USB-C.",
            price=3290000, original_price=3900000, stock=30, sold_count=156,
            brand="Keychron", is_featured=True, is_active=True,
            category_id=cats["ban-phim"].id,
            image_url="https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&h=500&fit=crop",
            specs=json.dumps({"Layout": "75% TKL", "Switch": "Gateron G Pro Red", "Kết nối": "Bluetooth 5.1 / USB-C", "Pin": "4000mAh", "Đèn": "RGB"})
        ),
        models.Product(
            name="ASUS ROG Strix Scope RX TKL Deluxe",
            slug="asus-rog-strix-scope-rx-tkl",
            description="Bàn phím cơ gaming ROG Strix Scope RX TKL với ROG RX Red Optical switch. RGB Aura Sync. Thiết kế TKL compact. Chống nước IPX4.",
            price=2590000, original_price=3200000, stock=25, sold_count=189,
            brand="ASUS ROG", is_featured=False, is_active=True,
            category_id=cats["ban-phim"].id,
            image_url="https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&h=500&fit=crop",
            specs=json.dumps({"Layout": "TKL", "Switch": "ROG RX Red Optical", "Kết nối": "USB-C", "Đèn": "RGB Aura Sync", "Chống nước": "IPX4"})
        ),
        models.Product(
            name="SteelSeries Apex Pro TKL Wireless 2023",
            slug="steelseries-apex-pro-tkl-wireless-2023",
            description="Bàn phím cơ wireless đỉnh cao với OmniPoint 2.0 Adjustable Magnetic Switch - tùy chỉnh lực kích từ 0.1mm đến 4.0mm. Display OLED nhỏ.",
            price=4290000, original_price=5000000, stock=15, sold_count=78,
            brand="SteelSeries", is_featured=True, is_active=True,
            category_id=cats["ban-phim"].id,
            image_url="https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&h=500&fit=crop",
            specs=json.dumps({"Layout": "TKL", "Switch": "OmniPoint 2.0 Magnetic", "Kết nối": "2.4GHz / USB-C", "Pin": "45h", "Tính năng": "OLED Display"})
        ),
        # ===== CHUOT =====
        models.Product(
            name="Logitech G Pro X Superlight 2 DEX",
            slug="logitech-g-pro-x-superlight-2-dex",
            description="Chuột gaming không dây siêu nhẹ 60g với sensor HERO 25K. Kết nối LIGHTSPEED 2.4GHz, pin 95h. Tốc độ 500IPS, 100-25600 DPI.",
            price=2990000, original_price=3500000, stock=35, sold_count=267,
            brand="Logitech", is_featured=True, is_active=True,
            category_id=cats["chuot"].id,
            image_url="https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&h=500&fit=crop",
            specs=json.dumps({"Sensor": "HERO 25K", "DPI": "100-25600", "Trọng lượng": "60g", "Pin": "95 giờ", "Kết nối": "LIGHTSPEED 2.4GHz"})
        ),
        models.Product(
            name="Razer DeathAdder V3 HyperSpeed Wireless",
            slug="razer-deathadder-v3-hyperspeed",
            description="Chuột gaming Razer DeathAdder V3 HyperSpeed với sensor Focus Pro 30K. Không dây HyperSpeed + Bluetooth. Chỉ 81g. 90 giờ pin.",
            price=1890000, original_price=2300000, stock=40, sold_count=345,
            brand="Razer", is_featured=False, is_active=True,
            category_id=cats["chuot"].id,
            image_url="https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&h=500&fit=crop",
            specs=json.dumps({"Sensor": "Focus Pro 30K", "DPI": "100-30000", "Trọng lượng": "81g", "Pin": "90 giờ"})
        ),
        # ===== TAI NGHE =====
        models.Product(
            name="SteelSeries Arctis Nova Pro Wireless",
            slug="steelseries-arctis-nova-pro-wireless",
            description="Tai nghe gaming cao cấp nhất với ANC active noise cancellation, Hi-Fi 360° spatial audio, 2 pin hot-swap. Kết nối 2.4GHz + Bluetooth 5.0.",
            price=6990000, original_price=8000000, stock=20, sold_count=89,
            brand="SteelSeries", is_featured=True, is_active=True,
            category_id=cats["tai-nghe"].id,
            image_url="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
            specs=json.dumps({"Driver": "40mm Neodymium", "Tần số": "10-40000Hz", "ANC": "Có", "Pin": "2x Hot-swap", "Kết nối": "2.4GHz + BT 5.0"})
        ),
        models.Product(
            name="Sony WH-1000XM5 Bluetooth ANC",
            slug="sony-wh-1000xm5-bluetooth-anc",
            description="Tai nghe Sony WH-1000XM5 với ANC tốt nhất thế giới. 30h pin, 3 min charge = 3h. Codec LDAC/AAC. Chất lượng âm thanh Hi-Res.",
            price=6490000, original_price=7500000, stock=25, sold_count=234,
            brand="Sony", is_featured=True, is_active=True,
            category_id=cats["tai-nghe"].id,
            image_url="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
            specs=json.dumps({"Driver": "30mm", "ANC": "Industry-leading", "Pin": "30 giờ", "Codec": "LDAC, AAC, SBC", "Trọng lượng": "250g"})
        ),
        models.Product(
            name="HyperX Cloud Alpha Wireless",
            slug="hyperx-cloud-alpha-wireless",
            description="Tai nghe gaming HyperX Cloud Alpha Wireless với pin 300h cực khủng. Driver Dual Chamber 50mm, kết nối 2.4GHz. Thiết kế memory foam.",
            price=2490000, original_price=3000000, stock=30, sold_count=178,
            brand="HyperX", is_featured=False, is_active=True,
            category_id=cats["tai-nghe"].id,
            image_url="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
            specs=json.dumps({"Driver": "Dual Chamber 50mm", "Pin": "300 giờ", "Kết nối": "2.4GHz", "Microphone": "Noise-cancelling có thể tháo rời"})
        ),
        # ===== GHE GAMING =====
        models.Product(
            name="Secretlab TITAN Evo 2022 SoftWeave Plus",
            slug="secretlab-titan-evo-2022-softweave",
            description="Ghế gaming Secretlab TITAN Evo 2022 với chất liệu SoftWeave Plus cao cấp. Lumbar hỗ trợ 4 chiều, tựa đầu memory foam. Bảo hành 5 năm.",
            price=10990000, original_price=13000000, stock=12, sold_count=56,
            brand="Secretlab", is_featured=True, is_active=True,
            category_id=cats["ghe-gaming"].id,
            image_url="https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=500&h=500&fit=crop",
            specs=json.dumps({"Vật liệu": "SoftWeave Plus fabric", "Tải trọng": "Đến 130kg", "Chiều cao": "157-205cm", "Cơ chế nghiêng": "135°", "Bảo hành": "5 năm"})
        ),
        models.Product(
            name="DXRacer Formula F08 Gaming Chair",
            slug="dxracer-formula-f08-gaming",
            description="Ghế gaming DXRacer Formula series với đệm memory foam, tựa lưng điều chỉnh 135°. Khung thép, caster PU 60mm. Phù hợp cho người cao từ 145-170cm.",
            price=4990000, original_price=6000000, stock=20, sold_count=123,
            brand="DXRacer", is_featured=False, is_active=True,
            category_id=cats["ghe-gaming"].id,
            image_url="https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=500&h=500&fit=crop",
            specs=json.dumps({"Tải trọng": "Đến 100kg", "Chiều cao": "145-170cm", "Cơ chế nghiêng": "135°"})
        ),
        # ===== MAINBOARD =====
        models.Product(
            name="ASUS ROG MAXIMUS Z790 HERO DDR5",
            slug="asus-rog-maximus-z790-hero",
            description="Mainboard Z790 ATX cao cấp nhất cho Intel 12/13/14th Gen. 20+1 Teamed power stages, DDR5 8000+MHz OC, PCIe 5.0 x4 M.2, WiFi 6E.",
            price=16990000, original_price=20000000, stock=8, sold_count=34,
            brand="ASUS ROG", is_featured=False, is_active=True,
            category_id=cats["mainboard"].id,
            image_url="https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&h=500&fit=crop",
            specs=json.dumps({"Socket": "LGA 1700", "Chipset": "Intel Z790", "RAM": "DDR5 up to 8000MHz OC", "M.2": "5x PCIe 4.0/5.0", "WiFi": "WiFi 6E"})
        ),
        models.Product(
            name="MSI MAG B760M MORTAR WIFI DDR5",
            slug="msi-mag-b760m-mortar-wifi-ddr5",
            description="Mainboard B760M mATX với DDR5, WiFi 6E. Hỗ trợ Intel 12/13/14th Gen. 12+1+1 Duet Rail Power System, PCIe 4.0 x4 M.2.",
            price=3990000, original_price=4800000, stock=25, sold_count=156,
            brand="MSI", is_featured=False, is_active=True,
            category_id=cats["mainboard"].id,
            image_url="https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&h=500&fit=crop",
            specs=json.dumps({"Socket": "LGA 1700", "Chipset": "Intel B760", "Form Factor": "mATX", "RAM": "DDR5 up to 7200MHz"})
        ),
        # ===== NGUON =====
        models.Product(
            name="Seasonic PRIME TX-1000 80+ Titanium 1000W",
            slug="seasonic-prime-tx-1000-titanium",
            description="Nguồn Seasonic PRIME TX-1000 công suất thực 1000W, 80+ Titanium (>94% hiệu suất). Full modular, bảo hành 12 năm. Siêu yên tĩnh Fanless mode.",
            price=6990000, original_price=8000000, stock=10, sold_count=45,
            brand="Seasonic", is_featured=False, is_active=True,
            category_id=cats["nguon-psu"].id,
            image_url="https://images.unsplash.com/photo-1555617981-dac3772e4783?w=500&h=500&fit=crop",
            specs=json.dumps({"Công suất": "1000W", "Chuẩn": "80+ Titanium", "Modular": "Full Modular", "Bảo hành": "12 năm", "Fanless": "Chế độ không quạt"})
        ),
        models.Product(
            name="Corsair RM1000x SHIFT 80+ Gold 1000W",
            slug="corsair-rm1000x-shift-gold-1000w",
            description="Nguồn Corsair RM1000x SHIFT 1000W 80+ Gold. Full modular với cổng cắm ở bên hông. Quạt 135mm Zero RPM mode. Bảo hành 10 năm.",
            price=4490000, original_price=5500000, stock=18, sold_count=89,
            brand="Corsair", is_featured=False, is_active=True,
            category_id=cats["nguon-psu"].id,
            image_url="https://images.unsplash.com/photo-1555617981-dac3772e4783?w=500&h=500&fit=crop",
            specs=json.dumps({"Công suất": "1000W", "Chuẩn": "80+ Gold", "Modular": "Full Modular", "Bảo hành": "10 năm"})
        ),
    ]
    db.add_all(products)
    db.commit()
    print(f"✓ Created {len(products)} products")

def seed_coupons():
    from datetime import datetime, timedelta
    coupons = [
        models.Coupon(
            code="WELCOME10",
            description="Giảm 10% cho đơn hàng đầu tiên",
            type=models.CouponType.percent,
            value=10,
            min_order_amount=500000,
            max_discount=500000,
            usage_limit=1000,
            is_active=True,
            expires_at=datetime.utcnow() + timedelta(days=365)
        ),
        models.Coupon(
            code="GEARSHOP50K",
            description="Giảm 50.000₫ cho đơn từ 1 triệu",
            type=models.CouponType.fixed,
            value=50000,
            min_order_amount=1000000,
            usage_limit=500,
            is_active=True,
            expires_at=datetime.utcnow() + timedelta(days=180)
        ),
        models.Coupon(
            code="SUMMER2024",
            description="Flash Sale mùa hè - Giảm 15% tối đa 1 triệu",
            type=models.CouponType.percent,
            value=15,
            min_order_amount=2000000,
            max_discount=1000000,
            usage_limit=200,
            is_active=True,
            expires_at=datetime.utcnow() + timedelta(days=60)
        ),
        models.Coupon(
            code="VIP200K",
            description="Ưu đãi VIP - Giảm 200.000₫",
            type=models.CouponType.fixed,
            value=200000,
            min_order_amount=5000000,
            usage_limit=100,
            is_active=True,
            expires_at=datetime.utcnow() + timedelta(days=90)
        ),
    ]
    db.add_all(coupons)
    db.commit()
    print(f"✓ Created {len(coupons)} coupons")

def seed_banners():
    banners = [
        models.Banner(
            title="RTX 4090 - Đỉnh Cao Gaming",
            subtitle="Card màn hình mạnh nhất thế giới - Giảm đến 15%",
            image_url="https://images.unsplash.com/photo-1591488320449-011701bb6704?w=1200&h=400&fit=crop",
            link="/products?category_slug=card-man-hinh",
            sort_order=1, is_active=True
        ),
        models.Banner(
            title="Laptop Gaming - Chiến Mọi Game",
            subtitle="Bộ sưu tập laptop gaming mới nhất 2024",
            image_url="https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=1200&h=400&fit=crop",
            link="/products?category_slug=laptop-gaming",
            sort_order=2, is_active=True
        ),
        models.Banner(
            title="Flash Sale - Giảm Đến 40%",
            subtitle="Hàng ngàn sản phẩm giá sốc mỗi ngày",
            image_url="https://images.unsplash.com/photo-1555617981-dac3772e4783?w=1200&h=400&fit=crop",
            link="/products?featured=true",
            sort_order=3, is_active=True
        ),
        models.Banner(
            title="Màn Hình OLED Gaming",
            subtitle="Trải nghiệm OLED siêu sắc nét 240Hz",
            image_url="https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1200&h=400&fit=crop",
            link="/products?category_slug=man-hinh",
            sort_order=4, is_active=True
        ),
    ]
    db.add_all(banners)
    db.commit()
    print(f"✓ Created {len(banners)} banners")

if __name__ == "__main__":
    print("🌱 Starting seed...")
    clear_data()
    users = seed_users()
    cats = seed_categories()
    seed_products(cats)
    seed_coupons()
    seed_banners()
    print("\n✅ Seed completed!")
    print("\n📋 Test accounts:")
    print("  Admin: admin@gearshop.vn / admin123")
    print("  User:  user@gearshop.vn / user123")
    print("  Demo:  demo@gearshop.vn / demo123")
    print("\n🎫 Test coupons: WELCOME10, GEARSHOP50K, SUMMER2024, VIP200K")
    db.close()
