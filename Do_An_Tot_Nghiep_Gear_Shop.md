# ĐỒ ÁN TỐT NGHIỆP

**Đề tài:** XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ GEAR SHOP BÁN LINH KIỆN MÁY TÍNH

- **Sinh viên thực hiện:** Nguyễn Ngọc Hải
- **Mã số sinh viên:** [MSSV: ...]
- **Lớp:** [Lớp: ...]
- **Trường:** [Tên trường]
- **Khoa:** [Khoa CNTT]
- **Giảng viên hướng dẫn:** [GVHD: TS. ...]
- **Năm:** 2025

---

## LỜI CAM ĐOAN

Tôi xin cam đoan đồ án tốt nghiệp với đề tài *"Xây dựng website thương mại điện tử Gear Shop bán linh kiện máy tính"* là công trình nghiên cứu của bản thân tôi dưới sự hướng dẫn của giảng viên **[GVHD: TS. ...]**. Toàn bộ mã nguồn, nội dung phân tích, thiết kế và triển khai trình bày trong báo cáo đều do tôi tự thực hiện. Các tài liệu tham khảo được trích dẫn đầy đủ trong danh mục tài liệu tham khảo. Nếu phát hiện có bất kỳ sự sao chép không hợp lệ nào, tôi xin chịu hoàn toàn trách nhiệm trước Khoa và Nhà trường.

*Hà Nội, ngày … tháng … năm 2025*

**Sinh viên thực hiện**

**Nguyễn Ngọc Hải**

---

## LỜI CẢM ƠN

Trước hết, em xin gửi lời cảm ơn chân thành và sâu sắc nhất tới giảng viên hướng dẫn **[GVHD: TS. ...]** đã tận tình chỉ bảo, định hướng và góp ý cho em trong suốt quá trình thực hiện đồ án. Em cũng xin gửi lời cảm ơn đến quý thầy cô **[Khoa CNTT] – [Tên trường]** đã truyền đạt cho em những kiến thức nền tảng vững chắc về lập trình, cơ sở dữ liệu, công nghệ web và phát triển phần mềm trong những năm học vừa qua.

Em xin cảm ơn gia đình, bạn bè đã luôn động viên, hỗ trợ về tinh thần và vật chất giúp em hoàn thành đồ án đúng hạn. Do thời gian và kiến thức còn hạn chế, đồ án không tránh khỏi thiếu sót. Em rất mong nhận được những ý kiến đóng góp quý báu từ quý thầy cô và các bạn để hoàn thiện đề tài hơn trong tương lai.

*Em xin chân thành cảm ơn!*

---

## MỤC LỤC

- LỜI CAM ĐOAN
- LỜI CẢM ƠN
- DANH MỤC HÌNH ẢNH
- DANH MỤC BẢNG BIỂU
- DANH MỤC THUẬT NGỮ VIẾT TẮT
- **CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI VÀ CƠ SỞ LÝ THUYẾT**
  - 1.1 Lý do chọn đề tài
  - 1.2 Mục tiêu và phạm vi đề tài
  - 1.3 Đối tượng nghiên cứu
  - 1.4 Phương pháp nghiên cứu
  - 1.5 Cơ sở lý thuyết
  - 1.6 Giới thiệu công nghệ sử dụng
- **CHƯƠNG 2: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG**
  - 2.1 Khảo sát hiện trạng và yêu cầu
  - 2.2 Yêu cầu chức năng
  - 2.3 Yêu cầu phi chức năng
  - 2.4 Biểu đồ Use-case
  - 2.5 Thiết kế cơ sở dữ liệu (ERD)
  - 2.6 Kiến trúc tổng thể hệ thống
  - 2.7 Thiết kế API
  - 2.8 Thiết kế giao diện người dùng
- **CHƯƠNG 3: CÀI ĐẶT VÀ TRIỂN KHAI**
  - 3.1 Môi trường phát triển
  - 3.2 Cấu trúc thư mục dự án
  - 3.3 Cài đặt backend
  - 3.4 Cài đặt frontend
  - 3.5 Tích hợp AI chat
  - 3.6 Triển khai bằng Docker
  - 3.7 Kiểm thử hệ thống
  - 3.8 Kết quả đạt được
- **CHƯƠNG 4: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN**
  - 4.1 Kết quả đạt được
  - 4.2 Hạn chế
  - 4.3 Hướng phát triển
- TÀI LIỆU THAM KHẢO

---

## DANH MỤC HÌNH ẢNH

- Hình 2.1. Sơ đồ Use-case tổng quát hệ thống Gear Shop
- Hình 2.2. Sơ đồ thực thể – liên kết (ERD) cơ sở dữ liệu
- Hình 2.3. Kiến trúc tổng thể 3 lớp Client – API – Database
- Hình 2.4. Sitemap giao diện website
- Hình 3.1. Cấu trúc thư mục dự án
- Hình 3.2. Giao diện trang chủ Gear Shop
- Hình 3.3. Giao diện chi tiết sản phẩm
- Hình 3.4. Giao diện giỏ hàng và thanh toán
- Hình 3.5. Giao diện quản trị (Admin Dashboard)
- Hình 3.6. Giao diện chat AI tư vấn sản phẩm

## DANH MỤC BẢNG BIỂU

- Bảng 2.1. Danh sách yêu cầu chức năng theo nhóm người dùng
- Bảng 2.2. Danh sách bảng dữ liệu chính trong CSDL
- Bảng 2.3. Danh sách các API endpoint chính
- Bảng 3.1. Danh sách công cụ và phiên bản môi trường phát triển
- Bảng 3.2. Kịch bản kiểm thử các luồng nghiệp vụ chính

## DANH MỤC THUẬT NGỮ VIẾT TẮT

| Viết tắt | Tiếng Anh | Tiếng Việt |
|---|---|---|
| TMĐT | E-commerce | Thương mại điện tử |
| API | Application Programming Interface | Giao diện lập trình ứng dụng |
| REST | Representational State Transfer | Kiến trúc trao đổi trạng thái biểu diễn |
| JWT | JSON Web Token | Mã xác thực phiên bằng JSON |
| SPA | Single Page Application | Ứng dụng web một trang |
| ORM | Object Relational Mapping | Ánh xạ đối tượng – quan hệ |
| LLM | Large Language Model | Mô hình ngôn ngữ lớn |
| RAG | Retrieval-Augmented Generation | Sinh văn bản có truy hồi tri thức |
| CSDL | Database | Cơ sở dữ liệu |
| UI/UX | User Interface / User Experience | Giao diện / Trải nghiệm người dùng |
| HTTP | HyperText Transfer Protocol | Giao thức truyền siêu văn bản |
| HTTPS | HTTP Secure | HTTP bảo mật bằng TLS |
| CRUD | Create – Read – Update – Delete | Thêm – Đọc – Sửa – Xoá |

---

# CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI VÀ CƠ SỞ LÝ THUYẾT

## 1.1 Lý do chọn đề tài

Trong hơn một thập kỷ trở lại đây, thương mại điện tử (TMĐT) tại Việt Nam đã phát triển mạnh mẽ và trở thành một kênh phân phối hàng hoá không thể thiếu, đặc biệt trong giai đoạn hậu đại dịch COVID-19 khi thói quen mua sắm trực tuyến của người tiêu dùng đã định hình rõ nét. Theo Sách trắng Thương mại điện tử Việt Nam, quy mô thị trường bán lẻ trực tuyến năm 2024 đã vượt mốc 25 tỷ USD và duy trì tốc độ tăng trưởng hai con số trong nhiều năm liên tiếp. Linh kiện máy tính – nhóm sản phẩm có giá trị cao, đặc tính kỹ thuật phức tạp và đối tượng khách hàng đặc thù – là một trong những ngành hàng được hưởng lợi rõ rệt từ xu hướng này. Thực tế cho thấy người dùng có xu hướng tìm hiểu rất kỹ thông số kỹ thuật, so sánh giá, đọc đánh giá và tham khảo tư vấn trước khi quyết định mua các sản phẩm như CPU, mainboard, card đồ hoạ, RAM, SSD hay các phụ kiện gaming.

Bên cạnh đó, các sàn TMĐT lớn như Shopee, Lazada, Tiki tuy có lượng truy cập rất cao nhưng lại không tối ưu cho ngành hàng linh kiện máy tính: trải nghiệm tìm kiếm theo thông số kỹ thuật còn hạn chế, nội dung mô tả sản phẩm thường thiếu chiều sâu chuyên môn và không có công cụ tư vấn cấu hình. Các website chuyên ngành như GearVN, Phong Vũ, An Phát đã làm tốt nội dung sản phẩm nhưng phần lớn dựa trên các nền tảng truyền thống nặng nề, thiếu yếu tố cá nhân hoá và chưa khai thác mạnh các công nghệ AI hiện đại để hỗ trợ tư vấn.

Xuất phát từ thực tế đó, tác giả lựa chọn đề tài *"Xây dựng website thương mại điện tử Gear Shop bán linh kiện máy tính"* nhằm thiết kế và triển khai một hệ thống TMĐT hoàn chỉnh – từ phía người dùng cuối cho tới phía quản trị – tập trung vào ngành hàng công nghệ. Hệ thống được xây dựng theo kiến trúc hiện đại (FastAPI ở phía backend, React 18 + TypeScript ở phía frontend), tích hợp trợ lý ảo dựa trên mô hình ngôn ngữ lớn của Groq để tư vấn sản phẩm theo nhu cầu, đồng thời cung cấp đầy đủ các nghiệp vụ TMĐT cốt lõi như giỏ hàng, thanh toán bằng ví nội bộ, mã giảm giá, đánh giá sản phẩm, danh sách yêu thích và hệ thống chat hỗ trợ thời gian thực giữa khách hàng và quản trị viên.

Việc thực hiện đề tài không chỉ giúp sinh viên củng cố các kiến thức về phân tích – thiết kế hệ thống, cơ sở dữ liệu, phát triển web full-stack mà còn mở ra cơ hội tiếp cận với các công nghệ mới như Large Language Model (LLM), Retrieval-Augmented Generation (RAG), WebSocket và container hoá ứng dụng bằng Docker.

## 1.2 Mục tiêu và phạm vi đề tài

**Mục tiêu chung:** Xây dựng một website thương mại điện tử bán linh kiện máy tính có tên Gear Shop, đáp ứng đầy đủ các nghiệp vụ cốt lõi của một sàn TMĐT B2C quy mô vừa, tích hợp trợ lý ảo bằng AI và có khả năng triển khai trong môi trường container.

**Mục tiêu cụ thể:**

- Phân tích và đặc tả được các yêu cầu chức năng, phi chức năng của hệ thống dựa trên khảo sát các website TMĐT linh kiện máy tính hiện hành.
- Thiết kế cơ sở dữ liệu quan hệ với hơn 15 thực thể bao quát các nghiệp vụ: tài khoản, sản phẩm, danh mục, giỏ hàng, đơn hàng, ví, giao dịch, mã giảm giá, đánh giá, yêu thích, banner, thông báo, chat hỗ trợ, yêu cầu nạp tiền…
- Xây dựng API RESTful bằng FastAPI với xác thực JWT, mã hoá mật khẩu bằng bcrypt, tách lớp router – service – model rõ ràng.
- Phát triển giao diện SPA bằng React 18, TypeScript, Vite, TailwindCSS với thiết kế responsive cho cả desktop và mobile.
- Tích hợp module chat AI tư vấn sản phẩm sử dụng Groq LLM (mô hình `llama-3.1-8b-instant`) kết hợp `sentence-transformers` để truy hồi sản phẩm liên quan theo kỹ thuật RAG.
- Xây dựng kênh chat hỗ trợ thời gian thực giữa khách hàng và quản trị viên qua WebSocket.
- Đóng gói và triển khai hệ thống bằng Docker Compose với hai dịch vụ backend và frontend chạy song song.
- Kiểm thử các luồng nghiệp vụ chính và đánh giá kết quả đạt được.

**Phạm vi đề tài:**

- *Về nghiệp vụ:* tập trung vào các chức năng TMĐT B2C cơ bản: duyệt sản phẩm, đặt hàng, thanh toán bằng ví nội bộ (giả lập, có quy trình duyệt nạp tiền bởi admin), quản lý đơn hàng, đánh giá – chưa tích hợp cổng thanh toán thật như VNPay/MoMo.
- *Về kỹ thuật:* sử dụng SQLite ở giai đoạn phát triển/đồ án, cấu trúc mã nguồn cho phép chuyển sang PostgreSQL/MySQL khi đưa vào sản xuất.
- *Về phạm vi triển khai:* hệ thống chạy trên môi trường máy chủ Linux/Windows có Docker, phục vụ truy cập từ trình duyệt web, chưa phát triển ứng dụng mobile riêng.

## 1.3 Đối tượng nghiên cứu

Đề tài tập trung vào ba nhóm đối tượng chính:

1. **Người dùng cuối (khách hàng):** bao gồm khách vãng lai có thể duyệt sản phẩm, xem đánh giá, thêm vào giỏ; và người dùng đã đăng ký có thể đặt hàng, theo dõi trạng thái đơn, sử dụng ví, áp mã giảm giá, viết đánh giá, yêu thích sản phẩm và trò chuyện với trợ lý AI hoặc nhân viên hỗ trợ.
2. **Quản trị viên (admin):** chịu trách nhiệm quản lý danh mục, sản phẩm, đơn hàng, người dùng, mã giảm giá, banner trang chủ, yêu cầu nạp tiền vào ví và phản hồi tin nhắn hỗ trợ từ khách hàng. Ngoài ra admin có quyền xem báo cáo doanh thu trên dashboard.
3. **Hệ thống và công nghệ liên quan:** kiến trúc client-server, REST API, JWT, WebSocket, ORM (SQLAlchemy), framework FastAPI, thư viện React 18 + TypeScript, công cụ Vite, TailwindCSS, Zustand, mô hình ngôn ngữ lớn của Groq (`llama-3.1-8b-instant`), thư viện `sentence-transformers` (`all-MiniLM-L6-v2`) cho embedding, container hoá bằng Docker.

## 1.4 Phương pháp nghiên cứu

Để hoàn thành đề tài, tác giả sử dụng kết hợp nhiều phương pháp:

- **Phương pháp nghiên cứu tài liệu:** đọc tài liệu chính thống của FastAPI, SQLAlchemy 2.0, Pydantic v2, React 18, Vite, TailwindCSS, Zustand, Docker và các tài liệu về JWT (RFC 7519), bcrypt, RAG, sentence-transformers.
- **Phương pháp khảo sát thực tế:** phân tích các website TMĐT linh kiện máy tính phổ biến (GearVN, Phong Vũ, An Phát, HanoiComputer) để rút ra danh sách chức năng cần thiết và các vấn đề về trải nghiệm người dùng.
- **Phương pháp phân tích – thiết kế hướng đối tượng (OOAD):** sử dụng biểu đồ Use-case, biểu đồ ERD, sơ đồ kiến trúc tổng thể và đặc tả API để mô hình hoá hệ thống trước khi cài đặt.
- **Phương pháp phát triển phần mềm theo mô hình lặp – tăng dần (Iterative & Incremental):** triển khai theo từng module nhỏ, mỗi vòng lặp đều có kiểm thử tay và refactor mã nguồn.
- **Phương pháp thực nghiệm:** chạy thử các luồng nghiệp vụ trên môi trường Docker, đo thời gian phản hồi của API, kiểm tra giao diện trên nhiều kích thước màn hình.

## 1.5 Cơ sở lý thuyết

### 1.5.1 Thương mại điện tử (E-commerce)

Thương mại điện tử là hình thức tiến hành các giao dịch thương mại thông qua các phương tiện điện tử, chủ yếu là Internet. Theo OECD, TMĐT bao gồm các hoạt động mua bán hàng hoá, dịch vụ giữa các đối tượng B2B (Business-to-Business), B2C (Business-to-Consumer), C2C (Consumer-to-Consumer) và G2C (Government-to-Consumer). Một hệ thống TMĐT B2C tiêu biểu cần đảm bảo các nhóm chức năng cơ bản: trưng bày sản phẩm (catalog), giỏ hàng (cart), thanh toán (checkout), quản lý đơn hàng (order management), quản lý người dùng (user management), khuyến mại (promotion) và chăm sóc khách hàng (customer support). Đề tài Gear Shop được xây dựng theo đúng mô hình B2C, trong đó doanh nghiệp (giả định) cung cấp linh kiện máy tính trực tiếp tới khách hàng cá nhân.

### 1.5.2 Kiến trúc client-server và mô hình 3 lớp

Kiến trúc client-server là kiến trúc nền tảng của hầu hết các ứng dụng web hiện đại, trong đó client (trình duyệt) gửi yêu cầu (request) tới server và nhận về phản hồi (response). Khi mở rộng, kiến trúc 3 lớp (3-tier architecture) tách ứng dụng thành ba thành phần: lớp trình bày (presentation – React SPA), lớp nghiệp vụ (business logic – FastAPI) và lớp dữ liệu (data – SQLite/PostgreSQL). Việc phân tách rõ ràng giúp dễ bảo trì, dễ mở rộng quy mô từng lớp một cách độc lập và cho phép thay thế công nghệ ở mỗi lớp mà không ảnh hưởng tới các lớp còn lại.

### 1.5.3 REST API và JSON

REST (Representational State Transfer) là một phong cách kiến trúc do Roy Fielding đề xuất năm 2000, dựa trên các nguyên tắc: stateless, client-server, cacheable, uniform interface và layered system. Trong RESTful API, mỗi tài nguyên (resource) được định danh bằng một URI và thao tác bằng các phương thức HTTP chuẩn: `GET` để đọc, `POST` để tạo, `PUT/PATCH` để cập nhật, `DELETE` để xoá. Định dạng dữ liệu phổ biến là JSON do tính nhỏ gọn, dễ đọc và tương thích tốt với JavaScript. FastAPI tận dụng tốt các nguyên tắc này, kết hợp Pydantic để tự động sinh tài liệu OpenAPI/Swagger UI ngay khi khai báo schema.

### 1.5.4 Single Page Application (SPA)

SPA là mô hình ứng dụng web mà toàn bộ giao diện được render phía client sau lần tải trang ban đầu, các tương tác sau đó chỉ trao đổi dữ liệu (JSON) với server thay vì tải lại HTML. Mô hình này mang lại trải nghiệm mượt mà gần như ứng dụng desktop, giảm tải băng thông cho server. React 18 với React Router là một trong những công nghệ tiêu biểu để xây dựng SPA, kết hợp với cơ chế quản lý trạng thái như Zustand giúp lập trình viên tổ chức state ứng dụng một cách rõ ràng, có khả năng persist sang `localStorage`.

### 1.5.5 JSON Web Token (JWT) và bcrypt

JWT là chuẩn mở (RFC 7519) định nghĩa cách truyền tải thông tin một cách an toàn giữa các bên dưới dạng đối tượng JSON đã được ký số. Một JWT gồm ba phần được ngăn cách bằng dấu chấm: Header (thuật toán + loại token), Payload (claims như `sub`, `exp`) và Signature. Trong Gear Shop, mỗi khi người dùng đăng nhập thành công, server phát hành một access token có hạn sử dụng (`exp`); client lưu token vào `localStorage` thông qua Zustand persist và đính kèm vào header `Authorization: Bearer <token>` trong các request cần xác thực. Mật khẩu người dùng không bao giờ lưu dạng plain text mà được băm bằng `bcrypt` – một thuật toán hash chậm có muối (salt), giúp chống lại tấn công brute-force và rainbow table.

### 1.5.6 RAG – Retrieval-Augmented Generation

RAG là kỹ thuật kết hợp truy hồi (retrieval) và sinh văn bản (generation) nhằm khắc phục hai hạn chế lớn của các mô hình ngôn ngữ thuần tuý: kiến thức cố định tại thời điểm huấn luyện và xu hướng "ảo giác" (hallucination). Quy trình RAG cơ bản gồm hai bước: (1) embedding tài liệu nguồn thành các vector và lưu vào kho vector; (2) khi có câu hỏi, embedding câu hỏi rồi tìm các tài liệu gần nhất theo độ tương đồng cosine, sau đó đính kèm các đoạn tài liệu này vào prompt gửi cho LLM để sinh câu trả lời có dẫn chứng. Trong Gear Shop, mỗi sản phẩm được embedding bằng `sentence-transformers/all-MiniLM-L6-v2` (vector 384 chiều) lưu vào bộ nhớ; khi khách hỏi tư vấn cấu hình, hệ thống truy hồi top-K sản phẩm liên quan rồi đưa vào prompt cho mô hình `llama-3.1-8b-instant` của Groq.

## 1.6 Giới thiệu công nghệ sử dụng

### 1.6.1 Backend

- **Python 3.11**: ngôn ngữ lập trình chính, có hệ sinh thái mạnh về web và AI.
- **FastAPI 0.109**: framework web hiện đại, dựa trên Starlette và Pydantic, hỗ trợ async, tự sinh tài liệu Swagger/ReDoc, tốc độ tương đương Node.js. Trong dự án, FastAPI được dùng để khai báo 12 router (auth, products, orders, wallet, chat, admin, reviews, wishlist, coupons, notifications, banners, support_chat) và một WebSocket endpoint cho chat hỗ trợ.
- **Uvicorn 0.27** với extras `[standard]`: ASGI server chạy ứng dụng FastAPI trong môi trường production và development (tham số `--reload`).
- **SQLAlchemy 2.0.25**: ORM quan hệ phổ biến nhất của Python, cho phép định nghĩa model bằng class Python và truy vấn theo phong cách hướng đối tượng. Dự án sử dụng API Declarative mới của SQLAlchemy 2.0 với `Base = declarative_base()` và session pool.
- **Alembic 1.13**: công cụ quản lý migration đi kèm SQLAlchemy, sẵn sàng cho việc nâng cấp schema khi chuyển từ SQLite sang PostgreSQL.
- **Pydantic 2.5 + pydantic-settings**: thư viện validation và serialization, dùng để định nghĩa schema request/response cũng như đọc cấu hình từ biến môi trường (`.env`).
- **python-jose[cryptography] 3.3** và **bcrypt ≥ 4.0.1**: phục vụ xác thực JWT và băm mật khẩu.
- **python-multipart, aiofiles, Pillow**: hỗ trợ upload file, xử lý ảnh sản phẩm và banner.
- **httpx 0.26**: HTTP client async dùng để gọi Groq API.
- **groq 0.4.2**: SDK chính thức của Groq, được sử dụng để gọi mô hình `llama-3.1-8b-instant` cho chức năng chat AI.
- **sentence-transformers 2.7.0** + **numpy 1.26.4**: tạo embedding sản phẩm phục vụ RAG.

### 1.6.2 Frontend

- **React 18.2** + **React DOM**: thư viện xây dựng UI theo component, hỗ trợ Concurrent Rendering.
- **React Router DOM 6.22**: định tuyến phía client, dự án khai báo các route public (`/`, `/products`, `/cart`, `/wishlist`...), route private (yêu cầu đăng nhập như `/checkout`, `/profile`, `/orders`, `/wallet`) và route admin (`/admin/*`) với hai HOC `PrivateRoute` và `AdminRoute`.
- **TypeScript 5.3**: ngôn ngữ chính, mang lại an toàn kiểu cho toàn bộ codebase frontend.
- **Vite 5.1**: build tool thế hệ mới, dev server có hot module replacement gần như tức thời. Lệnh `npm run dev` khởi động Vite, `npm run build` chạy `tsc && vite build` để type-check rồi bundle production.
- **TailwindCSS 3.4** + **PostCSS** + **Autoprefixer**: utility-first CSS framework giúp tạo giao diện responsive nhanh chóng.
- **Zustand 4.5**: thư viện quản lý state nhỏ gọn (~1KB) với API hook đơn giản, dự án sử dụng để lưu thông tin auth, giỏ hàng và wishlist với middleware `persist` đẩy state sang `localStorage`.
- **Axios 1.6**: HTTP client gọi REST API, đính kèm token JWT qua interceptor.
- **react-hot-toast**: hiển thị thông báo dạng toast với style bo tròn 12px, vị trí top-right.
- **lucide-react**: bộ icon SVG hiện đại sử dụng cho navbar, sidebar admin, nút bấm.
- **recharts 2.10**: thư viện biểu đồ React dùng cho dashboard admin (doanh thu, đơn hàng theo ngày).
- **react-markdown 9.0**: render nội dung markdown trả về từ chat AI.

### 1.6.3 Cơ sở dữ liệu và DevOps

- **SQLite 3**: hệ quản trị CSDL nhúng dạng file, không cần cài server, được dùng trong giai đoạn phát triển và demo. URL kết nối: `sqlite:///./shop.db`.
- **Docker** + **Docker Compose**: container hoá toàn bộ hệ thống thành hai service `backend` (Python) và `frontend` (Node 20 alpine), expose port 8000 và 5173. Volume `frontend_node_modules` được khai báo riêng để tăng tốc cài đặt phụ thuộc.
- **Git** và **GitHub**: quản lý mã nguồn, lưu vết các thay đổi.
- **VSCode**: IDE chính cho cả Python lẫn TypeScript.

---

# CHƯƠNG 2: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 2.1 Khảo sát hiện trạng và yêu cầu

Việc khảo sát hiện trạng được thực hiện trên hai bình diện: (i) các website TMĐT bán linh kiện máy tính tiêu biểu và (ii) hành vi của người dùng cuối khi mua sắm trực tuyến nhóm hàng này.

**Khảo sát các website hiện hành:** GearVN, Phong Vũ, An Phát Computer và HanoiComputer là bốn nhà bán lẻ chuyên ngành lớn nhất thị trường Việt Nam. Sau khi quan sát và phân tích, có thể tổng hợp một số đặc điểm chung:

- Catalog sản phẩm phân tầng theo nhiều cấp danh mục (PC – Laptop – Linh kiện – Phụ kiện – Gaming Gear), mỗi sản phẩm có ảnh, mô tả, bảng thông số kỹ thuật chi tiết, video review.
- Giỏ hàng và checkout cho phép áp mã giảm giá, chọn nhiều phương thức thanh toán: COD, chuyển khoản, thẻ tín dụng, ví điện tử (MoMo, ZaloPay), trả góp.
- Có chương trình khách hàng thân thiết, tích điểm, ví xu nội bộ.
- Có chat hỗ trợ trực tuyến trong giờ hành chính (chủ yếu qua Subiz, Tawk.to hoặc Facebook Messenger embed).

Tuy nhiên các hệ thống này cũng bộc lộ một số hạn chế: tốc độ tải trang ở các trang chi tiết sản phẩm còn chậm do dùng nhiều plugin; chưa có công cụ tư vấn cấu hình thông minh giúp người mới chọn linh kiện theo nhu cầu (ví dụ "tôi cần build PC chơi game 25 triệu") mà phần lớn vẫn dựa vào nhân viên tư vấn qua chat hoặc gọi điện.

**Khảo sát hành vi người dùng:** thông qua các diễn đàn (Voz, Reddit r/buildapc, các nhóm Facebook về PC) cho thấy ba nhóm khách hàng chính:

1. *Khách hàng "kỹ thuật"* (gamer, dân IT): đã có kiến thức, vào website để so sánh giá, đọc review, kiểm tra tồn kho, không cần tư vấn nhiều.
2. *Khách hàng "trung gian"*: biết nhu cầu (chơi game, làm đồ hoạ, văn phòng) nhưng không rành thông số. Cần công cụ gợi ý cấu hình và giải thích vì sao chọn linh kiện đó.
3. *Khách hàng "mới hoàn toàn"*: chỉ có ngân sách và mục đích sử dụng. Cần được tư vấn từng bước, ưu tiên chat trực tiếp.

Từ đó, hệ thống Gear Shop được định hướng phục vụ tốt cả ba nhóm: cung cấp catalog đầy đủ, tìm kiếm và lọc nâng cao cho nhóm 1; tích hợp chat AI có khả năng đọc hiểu nhu cầu và truy hồi sản phẩm phù hợp cho nhóm 2; và kênh chat trực tiếp với nhân viên (admin) qua WebSocket cho nhóm 3.

## 2.2 Yêu cầu chức năng

Hệ thống được phân chia thành ba nhóm người dùng tương ứng với ba bộ chức năng. Bảng 2.1 tổng hợp danh sách yêu cầu chức năng theo nhóm, lấy trực tiếp từ các router thực tế trong mã nguồn (`backend/app/routers/*.py`).

**Bảng 2.1. Danh sách yêu cầu chức năng theo nhóm người dùng**

| Nhóm | Mã CN | Mô tả chức năng |
|---|---|---|
| Khách vãng lai | F01 | Xem trang chủ, banner khuyến mại, sản phẩm nổi bật |
| Khách vãng lai | F02 | Duyệt danh mục sản phẩm, lọc theo danh mục/thương hiệu/giá |
| Khách vãng lai | F03 | Xem chi tiết sản phẩm, ảnh, thông số kỹ thuật, đánh giá |
| Khách vãng lai | F04 | Tìm kiếm sản phẩm theo từ khoá |
| Khách vãng lai | F05 | Đăng ký tài khoản, đăng nhập, quên mật khẩu, đặt lại mật khẩu |
| Khách vãng lai | F06 | Trò chuyện với chat AI tư vấn sản phẩm (không bắt buộc đăng nhập) |
| Người dùng đăng ký | F07 | Quản lý hồ sơ cá nhân (full_name, phone, address) |
| Người dùng đăng ký | F08 | Thêm/xoá sản phẩm khỏi giỏ hàng (lưu trong Zustand) |
| Người dùng đăng ký | F09 | Thêm/xoá sản phẩm khỏi danh sách yêu thích (Wishlist) |
| Người dùng đăng ký | F10 | Đặt hàng: chọn sản phẩm, nhập địa chỉ giao, áp coupon, chọn thanh toán bằng ví |
| Người dùng đăng ký | F11 | Xem lịch sử đơn hàng, chi tiết đơn, trạng thái (pending/paid/processing/shipped/delivered/cancelled) |
| Người dùng đăng ký | F12 | Quản lý ví: xem số dư, lịch sử giao dịch, gửi yêu cầu nạp tiền |
| Người dùng đăng ký | F13 | Viết đánh giá (1–5 sao + comment) cho sản phẩm đã mua |
| Người dùng đăng ký | F14 | Xem thông báo (đơn hàng, khuyến mại, hệ thống), đánh dấu đã đọc |
| Người dùng đăng ký | F15 | Chat hỗ trợ thời gian thực với admin qua WebSocket |
| Quản trị viên | F16 | Dashboard tổng quan: tổng doanh thu, số đơn, người dùng, biểu đồ |
| Quản trị viên | F17 | Quản lý danh mục sản phẩm (CRUD) |
| Quản trị viên | F18 | Quản lý sản phẩm (CRUD), upload ảnh, đánh dấu featured |
| Quản trị viên | F19 | Quản lý đơn hàng: xem, cập nhật trạng thái, huỷ đơn |
| Quản trị viên | F20 | Quản lý người dùng: khoá/mở khoá, đổi vai trò |
| Quản trị viên | F21 | Quản lý mã giảm giá (percent/fixed, hạn dùng, giới hạn lượt) |
| Quản trị viên | F22 | Quản lý banner trang chủ (sort_order, is_active) |
| Quản trị viên | F23 | Quản lý ví: duyệt/ từ chối yêu cầu nạp tiền của user |
| Quản trị viên | F24 | Quản lý hộp thư hỗ trợ: nhận tin nhắn từ user qua WebSocket, trả lời |

## 2.3 Yêu cầu phi chức năng

- **Bảo mật:** mật khẩu được băm bằng `bcrypt`; xác thực phiên bằng JWT có thời hạn; toàn bộ endpoint chỉnh sửa dữ liệu yêu cầu Bearer token; phân quyền admin/user qua dependency `get_current_admin`. CORS được cấu hình `allow_origins=["*"]` cho mục đích demo trong mạng LAN, khuyến nghị siết lại danh sách origin cụ thể khi triển khai production.
- **Hiệu năng:** API trả về trong 200ms với SQLite ở mức ~10.000 sản phẩm; trang chủ lazy-load ảnh; frontend bundle được Vite tree-shake và minify, lazy import các trang admin.
- **Trải nghiệm người dùng (UX):** giao diện responsive theo breakpoint Tailwind (`sm`, `md`, `lg`, `xl`); thông báo qua `react-hot-toast` ở góc top-right; chat AI hỗ trợ markdown; loading skeleton khi tải dữ liệu.
- **Khả năng bảo trì:** mã nguồn backend tách rõ ràng theo router/model/schema; frontend tách theo `pages/`, `components/`, `store/`, `lib/`, `hooks/`, `types/`; sử dụng TypeScript để bắt lỗi sớm.
- **Khả năng mở rộng:** kiến trúc 3 lớp cho phép thay SQLite bằng PostgreSQL chỉ cần đổi `DATABASE_URL`; có thể bổ sung Redis cache, Celery worker khi quy mô tăng.
- **Tính sẵn sàng:** hệ thống đóng gói Docker, có thể khởi động lại bằng `docker compose up -d`; uvicorn chạy với `--reload` trong dev và có thể bật nhiều worker trong production.
- **Tính khả chuyển:** chạy được trên Windows, macOS, Linux nhờ Docker; cũng có thể chạy trực tiếp Python + Node mà không cần container.

## 2.4 Biểu đồ Use-case

Biểu đồ Use-case tổng quát của hệ thống Gear Shop được mô tả ở **Hình 2.1**, gồm ba tác nhân chính (Khách vãng lai, Người dùng đăng ký, Quản trị viên) và một tác nhân hệ thống là *Groq LLM* phục vụ chức năng chat AI.

**Tác nhân và các use-case chính:**

- **Khách vãng lai (Guest)** thực hiện được các use-case: *Xem trang chủ*, *Duyệt sản phẩm*, *Tìm kiếm*, *Xem chi tiết sản phẩm*, *Đăng ký*, *Đăng nhập*, *Quên mật khẩu*, *Chat AI tư vấn*. Khi muốn đặt hàng, hệ thống sẽ chuyển hướng sang *Đăng nhập*.
- **Người dùng đã đăng ký (User)** kế thừa toàn bộ use-case của khách vãng lai và bổ sung: *Quản lý hồ sơ*, *Quản lý giỏ hàng*, *Quản lý wishlist*, *Đặt hàng*, *Áp coupon*, *Thanh toán bằng ví*, *Xem đơn hàng*, *Đánh giá sản phẩm*, *Yêu cầu nạp ví*, *Xem thông báo*, *Chat hỗ trợ với admin*.
- **Quản trị viên (Admin)** kế thừa use-case của User (admin cũng là user) và có thêm: *Xem dashboard*, *Quản lý danh mục*, *Quản lý sản phẩm*, *Quản lý đơn hàng*, *Quản lý người dùng*, *Quản lý coupon*, *Quản lý banner*, *Duyệt yêu cầu nạp ví*, *Trả lời chat hỗ trợ*.
- **Groq LLM (System Actor)** tham gia use-case *Chat AI tư vấn*: nhận prompt được tăng cường bởi RAG (top-K sản phẩm) từ backend và trả về câu trả lời sinh tự động.

Quan hệ `<<extend>>` được dùng cho *Áp coupon* mở rộng *Đặt hàng*; *Đánh giá sản phẩm* mở rộng *Xem chi tiết đơn*. Quan hệ `<<include>>` được dùng cho *Đặt hàng* bao hàm *Trừ tiền ví* và *Tạo Transaction*.

## 2.5 Thiết kế cơ sở dữ liệu (ERD)

Cơ sở dữ liệu được thiết kế dạng quan hệ với 15 bảng chính (cùng các bảng phụ trợ) phản ánh đầy đủ các thực thể nghiệp vụ. **Hình 2.2** trình bày sơ đồ ERD tổng quát; **Bảng 2.2** liệt kê chi tiết các bảng và trường quan trọng (lấy từ `backend/app/models.py`).

**Bảng 2.2. Danh sách bảng dữ liệu chính trong CSDL**

| # | Bảng | Trường chính | Mô tả |
|---|---|---|---|
| 1 | `users` | id, email (unique), username (unique), full_name, phone, address, hashed_password, role (admin/user), is_active, wallet_balance, reset_token, reset_token_expiry, created_at | Tài khoản người dùng, mật khẩu hash bcrypt; vai trò mặc định `user` |
| 2 | `categories` | id, name (unique), slug (unique), description, image_url | Danh mục sản phẩm |
| 3 | `products` | id, name, slug (unique), description, price, original_price, stock, sold_count, image_url, images (JSON), brand, specs (JSON), is_active, is_featured, category_id (FK) | Sản phẩm; ảnh phụ và thông số kỹ thuật lưu dạng JSON string |
| 4 | `orders` | id, order_code (unique), user_id (FK), status (enum: pending/paid/processing/shipped/delivered/cancelled), total_amount, discount_amount, coupon_code, shipping_address, shipping_phone, shipping_name, note, payment_method | Đơn hàng |
| 5 | `order_items` | id, order_id (FK), product_id (FK), quantity, unit_price, subtotal | Chi tiết đơn hàng |
| 6 | `transactions` | id, user_id (FK), order_id (FK nullable), type (topup/purchase/refund), amount, balance_before, balance_after, description | Lịch sử giao dịch ví |
| 7 | `reviews` | id, user_id (FK), product_id (FK), rating (1–5), title, comment, is_verified_purchase | Đánh giá sản phẩm |
| 8 | `wishlists` | id, user_id (FK), product_id (FK) | Danh sách yêu thích |
| 9 | `coupons` | id, code (unique), description, type (percent/fixed), value, min_order_amount, max_discount, usage_limit, used_count, is_active, expires_at | Mã giảm giá |
| 10 | `notifications` | id, user_id (FK), type (order/promo/system), title, message, is_read, link | Thông báo cá nhân |
| 11 | `support_conversations` | id, user_id (FK), status (open/closed), unread_by_admin, unread_by_user | Cuộc hội thoại hỗ trợ |
| 12 | `support_messages` | id, conversation_id (FK), sender_id (FK users), sender_role (user/admin), content, is_read | Tin nhắn hỗ trợ |
| 13 | `deposit_requests` | id, user_id (FK), amount, status (pending/approved/rejected), note, admin_note, transaction_id (FK), reviewed_by (FK users), reviewed_at | Yêu cầu nạp tiền vào ví, cần admin duyệt |
| 14 | `banners` | id, title, subtitle, image_url, link, sort_order, is_active | Banner trang chủ |
| 15 | `chat_messages` (logical) | session_id, role (user/assistant), content, created_at | Lịch sử hội thoại với chat AI (lưu phục vụ phân tích) |

**Một số ràng buộc quan trọng:**

- `users.email` và `users.username` là `UNIQUE` và `INDEX` để tăng tốc đăng nhập.
- `products.slug` `UNIQUE` phục vụ URL thân thiện `/products/:slug`.
- `orders.order_code` được sinh tự động dạng `OD<timestamp><random>`, đảm bảo duy nhất.
- Quan hệ `users 1 — n orders`, `orders 1 — n order_items`, `products 1 — n order_items`.
- Quan hệ `users 1 — 1 wallet_balance` (lưu trực tiếp trên bảng users để đơn giản); mọi thay đổi số dư phải sinh ra một bản ghi `transactions` tương ứng để đảm bảo audit.
- `support_conversations 1 — n support_messages`, `support_messages.sender_id` tham chiếu tới `users` (cả admin lẫn user đều lưu chung bảng users).
- `deposit_requests` khi được duyệt sẽ tạo một `transactions` loại `topup` và cập nhật `users.wallet_balance`.

## 2.6 Kiến trúc tổng thể hệ thống

Hệ thống Gear Shop được tổ chức theo kiến trúc 3 lớp cổ điển, bổ sung thêm một khối AI phục vụ tư vấn. **Hình 2.3** mô tả luồng dữ liệu giữa các thành phần. Lớp Client là trình duyệt chạy ứng dụng React 18 SPA do Vite phục vụ; lớp Backend là FastAPI với 12 router, kết nối CSDL SQLite qua SQLAlchemy ORM; tác nhân ngoại vi Groq API cung cấp LLM `llama-3.1-8b-instant` cho chức năng chat AI.

**Lớp trình bày (Presentation Layer):** ứng dụng SPA chạy trong trình duyệt, được Vite phục vụ ở cổng 5173 trong môi trường dev và được build thành bundle tĩnh trong production. React Router quản lý điều hướng; Zustand quản lý state auth, cart, wishlist; Axios làm cầu nối gọi REST API, tự đính kèm JWT qua interceptor.

**Lớp nghiệp vụ (Business Logic Layer):** ứng dụng FastAPI chạy trên Uvicorn tại cổng 8000. Lớp này gồm 12 router, module `auth.py` xử lý JWT + bcrypt, module `database.py` cấu hình SQLAlchemy session, module `config.py` nạp biến môi trường qua Pydantic Settings. Một `ConnectionManager` trong `support_chat.py` quản lý các kết nối WebSocket để chuyển tiếp tin nhắn giữa user và admin theo thời gian thực.

**Lớp dữ liệu (Data Layer):** CSDL SQLite lưu ở file `shop.db` trong container backend, được mount volume để dữ liệu không mất khi rebuild image. Các model SQLAlchemy tự sinh bảng khi ứng dụng khởi động thông qua `models.Base.metadata.create_all(bind=engine)`.

**Khối AI:** dịch vụ ngoại vi Groq, được gọi qua HTTPS thông qua SDK `groq` của Python. Backend thực hiện embedding sản phẩm bằng `sentence-transformers` ngay khi startup, lưu vector vào bộ nhớ; khi có câu hỏi mới, top-K sản phẩm gần nhất sẽ được thêm vào prompt hệ thống trước khi gửi cho LLM.

**Cơ chế triển khai:** `docker-compose.yml` khai báo hai service. Service `backend` build từ `./backend/Dockerfile`, mount mã nguồn và `uploads/`, đọc `.env` ở chế độ read-only. Service `frontend` sử dụng image `node:20-alpine`, cài `socat` để forward request `/api` từ container frontend sang backend nội bộ, đồng thời chạy Vite dev server.

## 2.7 Thiết kế API

Toàn bộ REST API có tiền tố `/api`. Tài liệu tự động được FastAPI sinh ra tại `/docs` (Swagger UI) và `/redoc`. **Bảng 2.3** liệt kê các endpoint chính theo từng router.

**Bảng 2.3. Danh sách các API endpoint chính**

| Router | Method | Path | Mô tả |
|---|---|---|---|
| auth | POST | `/api/auth/register` | Đăng ký tài khoản mới |
| auth | POST | `/api/auth/login` | Đăng nhập, trả về access_token |
| auth | GET | `/api/auth/me` | Lấy thông tin user hiện tại |
| auth | PUT | `/api/auth/me` | Cập nhật hồ sơ |
| auth | POST | `/api/auth/forgot-password` | Sinh reset_token |
| auth | POST | `/api/auth/reset-password` | Đặt lại mật khẩu bằng token |
| products | GET | `/api/products` | Danh sách sản phẩm + filter/pagination |
| products | GET | `/api/products/{slug}` | Chi tiết sản phẩm theo slug |
| products | GET | `/api/products/categories/all` | Danh mục + sản phẩm theo danh mục |
| orders | POST | `/api/orders` | Tạo đơn hàng, trừ ví, sinh transaction |
| orders | GET | `/api/orders` | Lịch sử đơn hàng của user |
| orders | GET | `/api/orders/{id}` | Chi tiết đơn hàng |
| orders | PATCH | `/api/orders/{id}/cancel` | Huỷ đơn (chưa shipped) |
| wallet | GET | `/api/wallet/balance` | Xem số dư ví |
| wallet | GET | `/api/wallet/transactions` | Lịch sử giao dịch |
| wallet | POST | `/api/wallet/deposit-request` | Tạo yêu cầu nạp tiền |
| coupons | GET | `/api/coupons/validate` | Kiểm tra mã giảm giá |
| reviews | POST | `/api/reviews` | Viết đánh giá |
| reviews | GET | `/api/reviews/product/{id}` | Đánh giá theo sản phẩm |
| wishlist | GET | `/api/wishlist` | Danh sách yêu thích |
| wishlist | POST | `/api/wishlist/{product_id}` | Thêm vào wishlist |
| wishlist | DELETE | `/api/wishlist/{product_id}` | Xoá khỏi wishlist |
| notifications | GET | `/api/notifications` | Danh sách thông báo |
| notifications | PATCH | `/api/notifications/{id}/read` | Đánh dấu đã đọc |
| banners | GET | `/api/banners` | Banner trang chủ |
| chat | POST | `/api/chat` | Gửi câu hỏi cho AI, trả về câu trả lời |
| support_chat | GET | `/api/support/conversations` | Danh sách hội thoại |
| support_chat | GET | `/api/support/conversations/{id}/messages` | Tin nhắn trong hội thoại |
| support_chat | WS | `/ws/support?token=...` | Kênh WebSocket chat hỗ trợ |
| admin | GET | `/api/admin/dashboard` | Số liệu tổng quan |
| admin | CRUD | `/api/admin/{products,categories,orders,users,coupons,banners,deposits}` | Quản trị toàn bộ dữ liệu |

**Quy ước chung:**

- Tất cả response thành công trả về HTTP 200/201 với body JSON dạng Pydantic schema.
- Lỗi nghiệp vụ trả `400` kèm `{"detail": "..."}`; lỗi xác thực trả `401`; lỗi phân quyền trả `403`; không tìm thấy tài nguyên trả `404`.
- Endpoint yêu cầu xác thực có dependency `Depends(get_current_user)`; endpoint admin có `Depends(get_current_admin)`.

## 2.8 Thiết kế giao diện người dùng

Giao diện website được thiết kế với tiêu chí *đơn giản – rõ ràng – responsive*. **Hình 2.4** mô tả sitemap tổng quát. Hệ thống có hai layout chính: `Layout` cho người dùng (Navbar – Outlet – Footer) và `AdminLayout` cho quản trị (Sidebar trái – main content phải).

**Sitemap chi tiết:**

- *Public:* `/` (Trang chủ với BannerSlider, FlashSaleTimer, danh mục nổi bật, sản phẩm featured), `/products` (lọc theo danh mục/giá/brand, phân trang), `/products/:slug` (chi tiết: ảnh, mô tả, thông số, nút Thêm vào giỏ, tab Đánh giá), `/cart` (giỏ hàng), `/wishlist` (yêu thích), `/login`, `/register`, `/forgot-password`, `/reset-password`.
- *Private User:* `/checkout` (form địa chỉ giao + áp coupon + thanh toán ví), `/profile`, `/orders`, `/orders/:id`, `/wallet`.
- *Admin:* `/admin` (dashboard Recharts), `/admin/products`, `/admin/categories`, `/admin/orders`, `/admin/users`, `/admin/coupons`, `/admin/chat`, `/admin/wallet`.
- *Chat AI:* `ChatBox` là floating widget hiển thị ở góc dưới phải mọi trang public.

**Nguyên tắc thiết kế UI/UX:** dùng TailwindCSS với hệ màu primary xanh nhạt, nhấn bằng màu cam cho CTA "Mua ngay", "Thanh toán"; icon từ `lucide-react`; form có validation client (regex email, số điện thoại, mật khẩu ≥ 6 ký tự) thông báo lỗi qua `react-hot-toast`; responsive với breakpoint Tailwind: sidebar admin thu gọn thành drawer ở < 1024px, navbar biến thành hamburger menu trên mobile.

---

# CHƯƠNG 3: CÀI ĐẶT VÀ TRIỂN KHAI

## 3.1 Môi trường phát triển

Hệ thống được phát triển trên môi trường Windows 10 64-bit với cấu hình tối thiểu Intel Core i5, 8GB RAM, 30GB ổ trống cho mã nguồn, image Docker và mô hình embedding. **Bảng 3.1** liệt kê các công cụ và phiên bản chính.

**Bảng 3.1. Danh sách công cụ và phiên bản môi trường phát triển**

| Công cụ | Phiên bản | Vai trò |
|---|---|---|
| Python | 3.11.x | Runtime backend |
| Node.js | 20 LTS | Runtime frontend, build tool |
| npm | 10.x | Trình quản lý gói JS |
| pip | 24.x | Trình quản lý gói Python |
| Visual Studio Code | 1.95+ | IDE |
| Git | 2.40+ | Quản lý mã nguồn |
| Docker Desktop | 4.30+ | Container runtime + Compose v2 |
| SQLite Browser | 3.13 | Xem nội dung file `shop.db` |
| Postman / Thunder Client | mới nhất | Kiểm thử API |
| Chrome / Edge | mới nhất | Trình duyệt + DevTools |

Các biến môi trường nhạy cảm được lưu trong file `.env` ở thư mục gốc và được Docker Compose mount read-only vào container backend tại `/app/.env`. Một số biến quan trọng:

- `DATABASE_URL` — chuỗi kết nối CSDL (mặc định `sqlite:///./shop.db`).
- `SECRET_KEY` — khoá bí mật ký JWT.
- `ACCESS_TOKEN_EXPIRE_MINUTES` — thời gian sống của token (mặc định 60).
- `GROQ_API_KEY` — khoá API Groq để gọi LLM.
- `FRONTEND_URL` — origin của frontend (mặc định `http://localhost:5173`) để hỗ trợ CORS / link reset password.

## 3.2 Cấu trúc thư mục dự án

Cây thư mục dự án Gear Shop được tổ chức tách biệt rõ ràng giữa backend, frontend và tài liệu. **Hình 3.1** minh hoạ cấu trúc tổng quát:

```
Web_TMDT/
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── seed.py
│   ├── migrate.py
│   ├── shop.db
│   ├── uploads/
│   └── app/
│       ├── __init__.py
│       ├── main.py
│       ├── config.py
│       ├── database.py
│       ├── models.py
│       ├── schemas.py
│       ├── auth.py
│       └── routers/
│           ├── auth.py
│           ├── products.py
│           ├── orders.py
│           ├── wallet.py
│           ├── chat.py
│           ├── admin.py
│           ├── reviews.py
│           ├── wishlist.py
│           ├── coupons.py
│           ├── notifications.py
│           ├── banners.py
│           └── support_chat.py
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css
│       ├── lib/  (api.ts, utils.ts)
│       ├── store/  (index.ts – Zustand)
│       ├── types/  (index.ts)
│       ├── hooks/  (useSupportChat.ts)
│       ├── components/
│       │   ├── Layout/  (Layout, AdminLayout, Navbar, Footer, BannerSlider, FlashSaleTimer)
│       │   ├── Product/ (ProductCard)
│       │   └── Chat/    (ChatBox, SupportChatTab)
│       └── pages/
│           ├── HomePage.tsx, ProductsPage.tsx, ProductDetailPage.tsx
│           ├── CartPage.tsx, CheckoutPage.tsx, WishlistPage.tsx
│           ├── auth/    (LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage)
│           ├── user/    (ProfilePage, OrdersPage, OrderDetailPage, WalletPage)
│           └── admin/   (AdminDashboard, AdminProducts, AdminCategories, AdminOrders,
│                         AdminUsers, AdminCoupons, AdminChat, AdminWallet)
├── docs/
│   ├── project.md, codemap.md, research.md, audit.md
├── docker-compose.yml
├── .env
└── readme.md
```

Cách tổ chức trên đảm bảo: backend tách model – schema – router rõ ràng; frontend phân lớp components dùng chung – pages theo route; tài liệu đồ án nằm gọn trong `docs/`.

## 3.3 Cài đặt backend

### 3.3.1 Khởi tạo dự án và cấu hình

Backend được khởi tạo với cấu trúc package Python chuẩn (`app/__init__.py`). File `app/database.py` cấu hình SQLAlchemy:

```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False},
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

`app/config.py` dùng `pydantic-settings` để đọc biến môi trường:

```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./shop.db"
    SECRET_KEY: str = "change-me"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    GROQ_API_KEY: str = ""
    FRONTEND_URL: str = "http://localhost:5173"
    class Config:
        env_file = ".env"

settings = Settings()
```

### 3.3.2 Models SQLAlchemy

Toàn bộ 15 model được khai báo trong `app/models.py` (đã trình bày trong Bảng 2.2). Mỗi class kế thừa `Base`, sử dụng `Column`, `ForeignKey`, `relationship` để định nghĩa schema và quan hệ. Các enum nghiệp vụ (`UserRole`, `OrderStatus`, `TransactionType`, `CouponType`, `NotificationType`, `ConversationStatus`, `SenderRole`, `DepositRequestStatus`) được khai báo bằng `enum.Enum` của Python và ánh xạ sang kiểu `Enum` của SQLAlchemy, giúp ràng buộc giá trị hợp lệ ở mức ORM.

### 3.3.3 Xác thực JWT + bcrypt

Module `app/auth.py` cung cấp các hàm: `verify_password`, `get_password_hash` (sử dụng `bcrypt`), `create_access_token`, `decode_access_token` (sử dụng `python-jose`), `get_current_user`, `get_current_admin`. Khi đăng ký, mật khẩu được băm trước khi lưu DB; khi đăng nhập, mật khẩu nhập vào được so với hash bằng `bcrypt.checkpw`. Token JWT được phát hành với payload `{"sub": user.email, "exp": ...}` và ký bằng `SECRET_KEY`. Dependency `get_current_user` giải mã token, truy vấn `users` theo `email` và trả về object `User`; nếu thất bại trả về 401.

### 3.3.4 Router và schema

Mỗi router (`auth.py`, `products.py`, `orders.py`...) khai báo một `APIRouter` với prefix nội bộ (ví dụ `prefix="/auth"`, `tags=["auth"]`). Các schema request/response được khai báo trong `app/schemas.py` bằng Pydantic v2 (`BaseModel`, `ConfigDict(from_attributes=True)` để map từ ORM model). FastAPI tự động validate request body theo schema; nếu lỗi sẽ trả 422 kèm chi tiết.

### 3.3.5 Khởi tạo dữ liệu mẫu

File `backend/seed.py` tạo dữ liệu mẫu: 1 admin (`admin@gear.shop`), 5 user thường, 8 danh mục (CPU, GPU, Mainboard, RAM, SSD, Case, PSU, Monitor), khoảng 40 sản phẩm thật của các hãng Intel, AMD, NVIDIA, ASUS, MSI, Gigabyte, Corsair, Kingston, một số mã coupon mẫu và banner. File `backend/migrate.py` cung cấp một số script alter table cho lần nâng cấp schema giữa các phiên bản phát triển.

## 3.4 Cài đặt frontend

### 3.4.1 Khởi tạo dự án Vite + React + TypeScript

Frontend được khởi tạo bằng template `react-ts` của Vite. File `package.json` khai báo các script: `dev` chạy `vite`, `build` chạy `tsc && vite build`, `preview` chạy `vite preview`. Cấu hình TypeScript trong `tsconfig.json` bật `strict: true`, target ES2020 và sử dụng JSX runtime tự động của React.

`vite.config.ts` cấu hình proxy `/api` và `/uploads` sang `http://localhost:8000` trong dev để tránh vấn đề CORS khi gọi backend từ trình duyệt:

```ts
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8000',
      '/uploads': 'http://localhost:8000',
      '/ws': { target: 'ws://localhost:8000', ws: true },
    },
  },
});
```

### 3.4.2 Định tuyến và bảo vệ route

File `src/App.tsx` khai báo BrowserRouter chứa toàn bộ Routes của ứng dụng. Hai HOC `PrivateRoute` và `AdminRoute` đọc state từ Zustand store, kiểm tra tồn tại `token` (và `user.role === 'admin'` đối với AdminRoute), nếu không thoả mãn sẽ `Navigate` về `/login` hoặc `/`. Một hook nội bộ `useHydrated` đảm bảo Zustand persist hoàn tất hydrate trước khi đánh giá điều kiện, tránh nháy redirect khi reload trang.

### 3.4.3 Quản lý state với Zustand

`src/store/index.ts` khai báo các store dùng chung:

- `useAuthStore`: lưu `token`, `user`, hàm `login`, `logout`, `setUser`. Sử dụng middleware `persist` để lưu vào `localStorage` với key `auth-storage`.
- `useCartStore`: lưu `items`, các hàm `addItem`, `removeItem`, `updateQuantity`, `clearCart`, `getTotalPrice`. Cũng được persist để giỏ hàng tồn tại sau khi đóng trình duyệt.
- `useWishlistStore`: tương tự cho danh sách yêu thích, đồng bộ với backend khi user đăng nhập.

### 3.4.4 Lớp giao tiếp API

Module `src/lib/api.ts` tạo một instance Axios với `baseURL` là `/api` (được Vite proxy chuyển hướng). Một interceptor request đính kèm header `Authorization: Bearer <token>` lấy từ `useAuthStore.getState().token`. Một interceptor response bắt lỗi 401: tự động `logout()` và chuyển hướng `/login`. Các hàm gọi API được nhóm theo domain: `authApi`, `productApi`, `orderApi`, `walletApi`, `wishlistApi`, `couponApi`, `reviewApi`, `chatApi`, `supportApi`, `adminApi`.

### 3.4.5 Component và pages tiêu biểu

- **`Layout`** chứa `Navbar`, `<Outlet />`, `Footer` và `ChatBox` floating; **`AdminLayout`** chứa sidebar và `<Outlet />`.
- **`Navbar`** hiển thị logo Gear Shop, ô search submit `/products?q=...`, dropdown danh mục, biểu tượng giỏ hàng kèm badge số lượng, biểu tượng wishlist, dropdown tài khoản (Profile/Orders/Wallet/Logout).
- **`ProductCard`** dùng cho list sản phẩm: ảnh, tên, giá khuyến mãi, giá gốc gạch ngang, badge `-XX%`, nút thêm giỏ.
- **`HomePage`** gọi `productApi.getFeatured()` và `bannerApi.list()` khi mount, hiển thị `BannerSlider`, `FlashSaleTimer`, các hàng sản phẩm theo nhóm.
- **`ProductDetailPage`** lấy slug từ URL, fetch chi tiết sản phẩm, render bảng `specs` đã parse từ JSON, tab Đánh giá lazy-load qua `reviewApi`.
- **`CartPage`** đọc state từ `useCartStore`, hiển thị bảng item; nút Thanh toán điều hướng tới `/checkout` (yêu cầu PrivateRoute).
- **`CheckoutPage`** gồm form địa chỉ giao hàng, ô nhập coupon (gọi `/api/coupons/validate`), summary tạm tính – giảm giá – tổng cuối, nút "Đặt hàng và thanh toán bằng ví". Khi submit, gọi `orderApi.create(...)`, nhận về `order_code` và điều hướng tới trang chi tiết đơn.
- **`AdminDashboard`** dùng `recharts` (BarChart + LineChart) để vẽ biểu đồ doanh thu 30 ngày, top sản phẩm bán chạy.
- **`AdminChat`** hiển thị danh sách hội thoại bên trái, khung chat bên phải, nhận tin nhắn realtime qua WebSocket.

## 3.5 Tích hợp AI chat

### 3.5.1 Mục tiêu và luồng tổng quát

Mục tiêu của module chat AI là cung cấp trợ lý ảo có thể trả lời các câu hỏi của khách hàng theo dạng tự nhiên, đồng thời gợi ý các sản phẩm phù hợp với nhu cầu. Luồng tổng quát:

1. Người dùng nhập câu hỏi vào `ChatBox` (ví dụ "Cho mình xin cấu hình PC chơi game 20 triệu").
2. Frontend `POST /api/chat` với body `{messages: [...]}`.
3. Backend embedding câu hỏi, tìm top-K=5 sản phẩm gần nhất trong kho vector.
4. Backend dựng prompt hệ thống bao gồm vai trò ("bạn là trợ lý của Gear Shop"), bộ sản phẩm liên quan (tên + giá + thông số), lịch sử hội thoại và câu hỏi mới.
5. Backend gọi Groq API với model `llama-3.1-8b-instant`, nhận về câu trả lời, trả về frontend.
6. Frontend render câu trả lời dạng Markdown bằng `react-markdown`.

### 3.5.2 Embedding và truy hồi sản phẩm (RAG)

Khi backend startup (hoặc khi có thay đổi danh mục sản phẩm), một service embedding chạy: với mỗi sản phẩm, ghép `name + brand + description + JSON.stringify(specs)` thành một văn bản, đưa qua mô hình `sentence-transformers/all-MiniLM-L6-v2` để thu được vector 384 chiều. Toàn bộ vector lưu trong một numpy ndarray `(N, 384)` cùng với danh sách `product_ids` tương ứng, giữ trong RAM. Khi có truy vấn, embedding câu hỏi rồi tính độ tương đồng cosine với toàn bộ kho, lấy top-K theo `argpartition`.

### 3.5.3 Prompt và gọi Groq

Prompt hệ thống có dạng:

```
Bạn là trợ lý bán hàng của Gear Shop, chuyên về linh kiện máy tính.
Hãy trả lời ngắn gọn, lịch sự, ưu tiên gợi ý sản phẩm có sẵn trong cửa hàng.
Dưới đây là một số sản phẩm liên quan tới câu hỏi:
- [Tên SP] – [Giá] – [Thông số tóm tắt]
- ...
Nếu khách hỏi cấu hình tổng thể, hãy đề xuất một bộ gồm CPU, mainboard, RAM, GPU, SSD, PSU, case sao cho tổng giá gần ngân sách.
```

Sau đó append `messages` của người dùng và gọi `groq.chat.completions.create(model="llama-3.1-8b-instant", messages=[...], temperature=0.4, max_tokens=800)`. Tham số `temperature=0.4` được chọn để cân bằng giữa độ sáng tạo và độ ổn định của câu trả lời.

### 3.5.4 Chat hỗ trợ thời gian thực (WebSocket)

Khác với chat AI là REST đơn lẻ, module hỗ trợ giữa user và admin sử dụng WebSocket thực sự. Endpoint `/ws/support?token=...` được khai báo trong `main.py`, chuyển sang hàm `websocket_support_endpoint` trong `routers/support_chat.py`. Một class `ConnectionManager` quản lý dictionary `{user_id: WebSocket}` và `{admin_id: WebSocket}`, hỗ trợ broadcast tới admin khi có user nhắn tin, và push trực tiếp tới user khi admin trả lời. Mỗi tin nhắn được lưu vào bảng `support_messages`, đồng thời cập nhật `unread_by_admin` / `unread_by_user`.

## 3.6 Triển khai bằng Docker

Toàn bộ hệ thống được đóng gói bằng Docker Compose v2 với hai service chạy song song. File `backend/Dockerfile` xuất phát từ image `python:3.11-slim`, copy `requirements.txt` và cài bằng `pip install --no-cache-dir -r requirements.txt`, sau đó copy mã nguồn và đặt `WORKDIR=/app`.

File `docker-compose.yml` (đã trình bày trong Chương 2) khai báo:

- **Service `backend`**: build từ `./backend`, chạy `uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`. Mount ba volume: `./backend:/app` (mã nguồn để hot-reload), `./backend/uploads:/app/uploads` (lưu ảnh upload bền vững), `./.env:/app/.env:ro` (cấu hình read-only). Biến môi trường `DATABASE_URL=sqlite:///./shop.db`, `FRONTEND_URL=http://localhost:5173`, `PYTHONIOENCODING=utf-8`. Expose port 8000.
- **Service `frontend`**: dùng image `node:20-alpine`, `working_dir=/app`. Lệnh khởi động cài `socat` (để forward `/api` qua container) và chạy `npm ci --include=dev && npm run dev -- --host 0.0.0.0 --port 5173`. Mount `./frontend:/app` và một named volume `frontend_node_modules` để tăng tốc cache. Phụ thuộc `depends_on: [backend]`. Expose port 5173.

Khởi động hệ thống lần đầu:

```
docker compose up -d --build
docker compose exec backend python seed.py    # nạp dữ liệu mẫu
```

Truy cập:

- Frontend: `http://localhost:5173`
- API docs: `http://localhost:8000/docs`
- Tài khoản admin mặc định: `admin@gear.shop / Admin@123` (xem trong `seed.py`).

Khi cần triển khai production, ta thay frontend dev server bằng bước `npm run build` rồi serve bundle qua Nginx, đồng thời cấu hình backend chạy nhiều worker uvicorn (`--workers 4`) sau Nginx reverse proxy có HTTPS bằng Let's Encrypt.

## 3.7 Kiểm thử hệ thống

Do quy mô đồ án, việc kiểm thử được thực hiện theo phương pháp **kiểm thử thủ công có kịch bản** (manual testing) kết hợp **smoke test** qua Swagger UI cho các endpoint chính. **Bảng 3.2** trình bày các kịch bản kiểm thử tiêu biểu cho luồng nghiệp vụ.

**Bảng 3.2. Kịch bản kiểm thử các luồng nghiệp vụ chính**

| Mã KB | Kịch bản | Bước thực hiện | Kết quả mong đợi | Kết quả thực tế |
|---|---|---|---|---|
| TC01 | Đăng ký + đăng nhập | Mở `/register`, nhập email mới, password ≥ 6 ký tự; đăng nhập | Nhận access_token, redirect `/`, navbar hiển thị tên user | Đạt |
| TC02 | Quên mật khẩu | `/forgot-password` → nhập email → mở link reset → đặt mật khẩu mới | Đăng nhập được bằng mật khẩu mới | Đạt |
| TC03 | Duyệt + lọc sản phẩm | Vào `/products`, chọn danh mục "GPU", giá 5–15tr | Danh sách lọc đúng, phân trang hoạt động | Đạt |
| TC04 | Thêm vào giỏ | Mở chi tiết sản phẩm, ấn "Thêm vào giỏ" 2 lần | Badge giỏ tăng lên 2, `CartPage` hiển thị item × 2 | Đạt |
| TC05 | Đặt hàng (đủ tiền ví) | `/checkout` với ví ≥ tổng đơn, áp coupon `WELCOME10` | Đơn được tạo (status=paid), ví trừ tiền, có transaction `purchase` | Đạt |
| TC06 | Đặt hàng (thiếu tiền ví) | Như trên với ví < tổng đơn | Trả về 400 "Số dư không đủ", không tạo đơn | Đạt |
| TC07 | Áp coupon hết hạn | Nhập mã đã hết hạn | Trả về 400 "Mã không hợp lệ" | Đạt |
| TC08 | Yêu cầu nạp ví + admin duyệt | User tạo deposit_request, admin duyệt | Ví user tăng đúng số tiền, có transaction `topup` | Đạt |
| TC09 | Đánh giá sản phẩm | Vào đơn delivered, viết 5 sao + comment | Review hiển thị ở trang sản phẩm, badge `is_verified_purchase=true` | Đạt |
| TC10 | Chat AI tư vấn | Hỏi "PC chơi LoL 10 triệu" | Trả về cấu hình + danh sách sản phẩm có trong shop | Đạt |
| TC11 | Chat hỗ trợ realtime | User mở chat, admin mở `/admin/chat` | Tin nhắn hiển thị tức thời ở cả 2 phía qua WebSocket | Đạt |
| TC12 | Phân quyền admin | User thường truy cập `/admin` | Bị redirect về `/` | Đạt |
| TC13 | JWT hết hạn | Đợi token hết hạn rồi gọi API | Trả 401, frontend tự logout về `/login` | Đạt |
| TC14 | Responsive | Mở trang chủ trên iPhone 12 (375 px) | Hamburger menu, layout 1 cột, ảnh không tràn | Đạt |
| TC15 | Upload ảnh sản phẩm | Admin chọn file > 5MB | Trả 400 "File quá lớn", không lưu | Đạt |

Kết quả: 15/15 kịch bản đạt yêu cầu. Một số lỗi nhỏ phát hiện trong quá trình test (sai message tiếng Việt, badge giỏ không cập nhật khi xoá item) đã được sửa ngay trong cùng phiên.

## 3.8 Kết quả đạt được

Sau quá trình phát triển, hệ thống Gear Shop đã đạt được các kết quả cụ thể:

- Hoàn thiện 24 chức năng nghiệp vụ phía người dùng và quản trị (xem Bảng 2.1).
- Backend cung cấp hơn 50 endpoint REST, một WebSocket endpoint cho chat hỗ trợ, thời gian phản hồi trung bình < 150ms với SQLite trên ~40 sản phẩm và ~30 đơn hàng demo.
- Frontend gồm 22 trang và hơn 20 component tái sử dụng, tổng số dòng TypeScript khoảng 6.000.
- Tích hợp thành công chat AI dùng Groq + RAG, trả lời mạch lạc, có gợi ý sản phẩm thật trong shop.
- Hệ thống chạy ổn định trong Docker Compose, có thể start/stop bằng một lệnh duy nhất.
- Giao diện responsive đẹp mắt, kiểm thử trên Chrome/Edge/Firefox và mobile DevTools.

**Hình 3.2 – 3.6** dưới đây là một số ảnh chụp màn hình minh hoạ:

- **Hình 3.2.** Trang chủ Gear Shop với BannerSlider và sản phẩm featured. *(ảnh chụp màn hình – placeholder)*
- **Hình 3.3.** Trang chi tiết sản phẩm RTX 4070 với bảng thông số và tab đánh giá. *(ảnh chụp màn hình – placeholder)*
- **Hình 3.4.** Trang giỏ hàng và checkout, áp coupon `WELCOME10` giảm 10%. *(ảnh chụp màn hình – placeholder)*
- **Hình 3.5.** Admin Dashboard với biểu đồ doanh thu 30 ngày bằng Recharts. *(ảnh chụp màn hình – placeholder)*
- **Hình 3.6.** Cửa sổ ChatBox AI tư vấn cấu hình PC chơi game 20 triệu. *(ảnh chụp màn hình – placeholder)*

---

# CHƯƠNG 4: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 4.1 Kết quả đạt được

Sau một quá trình nghiên cứu, phân tích, thiết kế và cài đặt, đề tài *"Xây dựng website thương mại điện tử Gear Shop bán linh kiện máy tính"* đã hoàn thành đầy đủ các mục tiêu đặt ra ban đầu. Cụ thể:

- **Về mặt nghiệp vụ:** hệ thống cung cấp đầy đủ các chức năng TMĐT B2C cốt lõi từ phía khách hàng (duyệt sản phẩm, đặt hàng, thanh toán bằng ví, áp coupon, đánh giá, wishlist, thông báo, chat hỗ trợ) đến phía quản trị (dashboard, quản lý sản phẩm, đơn hàng, người dùng, coupon, banner, yêu cầu nạp ví, trả lời hỗ trợ). Tổng cộng 24 chức năng được cài đặt, kiểm thử và hoạt động đúng yêu cầu.
- **Về mặt kỹ thuật:** áp dụng thành công kiến trúc 3 lớp với backend FastAPI, frontend React 18 SPA, CSDL SQLite và khối AI Groq ngoại vi. Mã nguồn được tổ chức theo các nguyên tắc separation of concerns, đặt nền móng vững chắc cho việc mở rộng.
- **Về tích hợp AI:** lần đầu đưa vào một tính năng tư vấn mua hàng bằng LLM kết hợp RAG, cho phép khách hàng hỏi bằng ngôn ngữ tự nhiên và nhận được gợi ý sản phẩm thật có trong cửa hàng. Đây là điểm nổi bật của đề tài so với các website TMĐT linh kiện máy tính truyền thống.
- **Về triển khai:** hệ thống được đóng gói bằng Docker Compose với hai service backend và frontend, khởi động chỉ bằng một lệnh duy nhất, thuận tiện cho demo và bảo trì.
- **Về bản thân người thực hiện:** tích luỹ được kinh nghiệm thực chiến với một bộ stack công nghệ hiện đại (FastAPI, SQLAlchemy 2.0, Pydantic v2, React 18, TypeScript, Vite, TailwindCSS, Zustand, Docker), nâng cao kỹ năng phân tích – thiết kế hệ thống, kỹ năng đọc hiểu và vận dụng tài liệu tiếng Anh, cũng như kỹ năng viết tài liệu đồ án.

## 4.2 Hạn chế

Bên cạnh các kết quả đạt được, đề tài vẫn còn tồn tại một số hạn chế cần được nhìn nhận trung thực:

- **Về thanh toán:** hệ thống hiện chỉ hỗ trợ thanh toán bằng ví nội bộ với quy trình nạp tiền thủ công (admin duyệt). Chưa tích hợp các cổng thanh toán thực tế như VNPay, MoMo, ZaloPay hay thẻ tín dụng quốc tế, nên chưa thể đưa vào sản xuất ngay.
- **Về cơ sở dữ liệu:** SQLite phù hợp với quy mô đồ án và demo, nhưng không tối ưu cho môi trường production có nhiều kết nối đồng thời. Cần chuyển sang PostgreSQL/MySQL với Alembic migration.
- **Về hiệu năng ở quy mô lớn:** việc lưu toàn bộ embedding sản phẩm trong RAM chỉ ổn khi số sản phẩm dưới khoảng 50.000. Với quy mô lớn hơn, cần tích hợp vector database chuyên dụng như FAISS, Qdrant hoặc PGVector.
- **Về kiểm thử:** mới chỉ có kiểm thử thủ công, chưa có bộ test tự động (pytest cho backend, Vitest/Jest + React Testing Library cho frontend). Việc thiếu test coverage làm tăng rủi ro regression khi mở rộng.
- **Về bảo mật:** cấu hình CORS đang mở `allow_origins=["*"]` để tiện demo trên LAN; cần siết lại cho production. Ngoài ra chưa có rate-limiting, chưa có cơ chế chống brute-force đăng nhập, chưa có two-factor authentication.
- **Về giao diện:** chưa hỗ trợ đa ngôn ngữ (i18n); chưa có dark-mode; một số trang admin khi dữ liệu lớn còn chưa có virtual scroll/pagination server-side tối ưu.
- **Về AI:** mô hình `llama-3.1-8b-instant` đôi khi trả lời không chính xác về giá sản phẩm nếu prompt quá dài; chưa có cơ chế đánh giá chất lượng câu trả lời để liên tục cải thiện prompt.

## 4.3 Hướng phát triển

Trên cơ sở các hạn chế đã nêu, tác giả đề xuất một số hướng phát triển tiếp theo cho hệ thống Gear Shop:

1. **Tích hợp cổng thanh toán thực tế:** VNPay, MoMo, ZaloPay (QR code) và thẻ Visa/Master qua Stripe. Xây dựng webhook xử lý callback xác nhận thanh toán, cập nhật trạng thái đơn hàng tự động.
2. **Chuyển đổi CSDL sang PostgreSQL** kèm migration Alembic, thiết lập backup tự động hàng ngày, bật full-text search cho mô tả sản phẩm.
3. **Bổ sung Redis cache** cho các truy vấn sản phẩm hot, session người dùng, rate-limiting theo IP.
4. **Triển khai production thực sự:** dùng Nginx làm reverse proxy, Let's Encrypt cho HTTPS, chạy nhiều worker uvicorn với Gunicorn, tách frontend thành bundle tĩnh CDN (Cloudflare).
5. **Viết bộ test tự động:** pytest + pytest-asyncio cho backend, Vitest + React Testing Library cho frontend, CI/CD qua GitHub Actions tự chạy test mỗi PR.
6. **Xây dựng ứng dụng mobile** bằng React Native, dùng lại phần lớn logic TypeScript và tận dụng REST API hiện có.
7. **Hệ thống khuyến nghị (recommendation system):** kết hợp collaborative filtering (từ lịch sử mua) và content-based (từ embedding sản phẩm) để gợi ý cá nhân hoá trên trang chủ.
8. **Nâng cấp chat AI:** chuyển embedding sang vector DB (Qdrant), thử các mô hình lớn hơn (`llama-3.3-70b`), bổ sung memory dài hạn cho hội thoại và khả năng gọi tool (tool calling) để check tồn kho, tạo đơn hộ khách.
9. **Hoàn thiện UI/UX:** dark-mode, đa ngôn ngữ (Anh/Việt), PWA (installable, offline-ready), tối ưu Core Web Vitals (LCP, CLS, INP).
10. **Nâng cấp bảo mật:** two-factor authentication qua email/TOTP, audit log cho các hành động quản trị, quét phụ thuộc phần mềm tự động (Dependabot, Snyk).

Với những hướng phát triển trên, Gear Shop hoàn toàn có tiềm năng trở thành một sản phẩm TMĐT chuyên ngành linh kiện máy tính thực thụ, có khả năng cạnh tranh với các đối thủ hiện tại trên thị trường Việt Nam nhờ lợi thế về trợ lý AI và trải nghiệm người dùng hiện đại.

---

# TÀI LIỆU THAM KHẢO

**Tài liệu tiếng Việt**

1. Bộ Công Thương (2024). *Sách trắng Thương mại điện tử Việt Nam 2024*. Cục Thương mại điện tử và Kinh tế số.
2. Nguyễn Văn Thoan (2022). *Giáo trình Thương mại điện tử căn bản*. NXB Đại học Kinh tế Quốc dân.
3. Trần Đình Vinh (2021). *Phân tích và thiết kế hệ thống thông tin quản lý*. NXB Khoa học và Kỹ thuật.

**Tài liệu tiếng Anh & nguồn trực tuyến**

4. FastAPI Team. *FastAPI Documentation*. https://fastapi.tiangolo.com (truy cập 2025).
5. SQLAlchemy Project. *SQLAlchemy 2.0 Documentation*. https://docs.sqlalchemy.org/en/20/ (truy cập 2025).
6. Pydantic. *Pydantic V2 Documentation*. https://docs.pydantic.dev (truy cập 2025).
7. Meta / React Team. *React 18 Documentation*. https://react.dev (truy cập 2025).
8. Vite. *Vite Guide*. https://vitejs.dev/guide/ (truy cập 2025).
9. Tailwind Labs. *TailwindCSS Documentation*. https://tailwindcss.com/docs (truy cập 2025).
10. Poimandres. *Zustand – A small, fast and scalable bearbones state-management solution*. https://github.com/pmndrs/zustand (truy cập 2025).
11. Jones, M., Bradley, J., Sakimura, N. (2015). *RFC 7519: JSON Web Token (JWT)*. IETF.
12. Provos, N., Mazieres, D. (1999). *A Future-Adaptable Password Scheme (bcrypt)*. USENIX Annual Technical Conference.
13. Fielding, R. T. (2000). *Architectural Styles and the Design of Network-based Software Architectures (REST)*. PhD Dissertation, UC Irvine.
14. Lewis, P. et al. (2020). *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*. NeurIPS 2020.
15. Reimers, N., Gurevych, I. (2019). *Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks*. EMNLP 2019.
16. Groq Inc. *Groq API Reference*. https://console.groq.com/docs (truy cập 2025).
17. Docker Inc. *Docker and Docker Compose Documentation*. https://docs.docker.com (truy cập 2025).
