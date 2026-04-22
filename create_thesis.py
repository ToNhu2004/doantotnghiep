# -*- coding: utf-8 -*-
"""
Sinh file Word (.docx) đồ án tốt nghiệp cho dự án Gear Shop.
Chạy: python create_thesis.py
"""
import os
import sys

try:
    from docx import Document
    from docx.shared import Pt, Cm, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
    from docx.oxml.ns import qn
    from docx.oxml import OxmlElement
except ImportError:
    print("[!] Thiếu thư viện python-docx. Cài bằng lệnh:")
    print("    pip install python-docx")
    sys.exit(1)


OUTPUT_FILE = "Do_An_Tot_Nghiep_NTech_Thuong_Mai_Dien_Tu_4_Chuong_Ban_Day_Du_30_Trang.docx"
FONT_NAME = "Times New Roman"
BODY_SIZE = 13


# ---------- Helpers ----------

def set_run_font(run, size=BODY_SIZE, bold=False, italic=False, color=None):
    run.font.name = FONT_NAME
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    if color:
        run.font.color.rgb = color
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = OxmlElement('w:rFonts')
        rPr.append(rFonts)
    rFonts.set(qn('w:ascii'), FONT_NAME)
    rFonts.set(qn('w:hAnsi'), FONT_NAME)
    rFonts.set(qn('w:cs'), FONT_NAME)
    rFonts.set(qn('w:eastAsia'), FONT_NAME)


def add_paragraph(doc, text, size=BODY_SIZE, bold=False, italic=False,
                  align=WD_ALIGN_PARAGRAPH.JUSTIFY, first_line_indent=0.8,
                  space_after=4, line_spacing=1.5):
    p = doc.add_paragraph()
    p.alignment = align
    pf = p.paragraph_format
    pf.line_spacing = line_spacing
    pf.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
    pf.space_after = Pt(space_after)
    if first_line_indent and align == WD_ALIGN_PARAGRAPH.JUSTIFY:
        pf.first_line_indent = Cm(first_line_indent)
    run = p.add_run(text)
    set_run_font(run, size=size, bold=bold, italic=italic)
    return p


def add_heading(doc, text, level=1):
    sizes = {1: 16, 2: 14, 3: 13}
    size = sizes.get(level, 13)
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    pf = p.paragraph_format
    pf.space_before = Pt(12)
    pf.space_after = Pt(6)
    pf.line_spacing = 1.5
    pf.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
    run = p.add_run(text)
    set_run_font(run, size=size, bold=True,
                 color=RGBColor(0x1F, 0x3A, 0x5F) if level == 1 else None)
    p.style = doc.styles['Normal']
    return p


def add_centered(doc, text, size=BODY_SIZE, bold=False, space_after=6):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pf = p.paragraph_format
    pf.line_spacing = 1.5
    pf.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
    pf.space_after = Pt(space_after)
    run = p.add_run(text)
    set_run_font(run, size=size, bold=bold)
    return p


def add_bullets(doc, items, size=BODY_SIZE):
    for it in items:
        p = doc.add_paragraph(style='List Bullet')
        pf = p.paragraph_format
        pf.line_spacing = 1.5
        pf.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
        pf.space_after = Pt(2)
        run = p.add_run(it)
        set_run_font(run, size=size)


def page_break(doc):
    doc.add_page_break()


def add_page_number(doc):
    section = doc.sections[0]
    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    set_run_font(run, size=12)
    fldChar1 = OxmlElement('w:fldChar')
    fldChar1.set(qn('w:fldCharType'), 'begin')
    instrText = OxmlElement('w:instrText')
    instrText.set(qn('xml:space'), 'preserve')
    instrText.text = 'PAGE'
    fldChar2 = OxmlElement('w:fldChar')
    fldChar2.set(qn('w:fldCharType'), 'end')
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)


def add_table(doc, headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = 'Light Grid Accent 1'
    hdr_cells = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr_cells[i].text = ''
        run = hdr_cells[i].paragraphs[0].add_run(h)
        set_run_font(run, size=12, bold=True)
    for r_idx, row in enumerate(rows, start=1):
        cells = table.rows[r_idx].cells
        for i, val in enumerate(row):
            cells[i].text = ''
            run = cells[i].paragraphs[0].add_run(str(val))
            set_run_font(run, size=11)
    doc.add_paragraph()


def setup_document(doc):
    section = doc.sections[0]
    section.page_height = Cm(29.7)
    section.page_width = Cm(21.0)
    section.top_margin = Cm(2)
    section.bottom_margin = Cm(2)
    section.left_margin = Cm(3)
    section.right_margin = Cm(2)
    style = doc.styles['Normal']
    style.font.name = FONT_NAME
    style.font.size = Pt(BODY_SIZE)
    rPr = style.element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = OxmlElement('w:rFonts')
        rPr.append(rFonts)
    rFonts.set(qn('w:ascii'), FONT_NAME)
    rFonts.set(qn('w:hAnsi'), FONT_NAME)
    rFonts.set(qn('w:eastAsia'), FONT_NAME)


# ---------- Cover & Front matter ----------

def build_cover(doc):
    add_centered(doc, "[Tên trường]", size=14, bold=True, space_after=2)
    add_centered(doc, "[Khoa CNTT]", size=13, bold=True, space_after=24)
    for _ in range(2):
        add_centered(doc, "", size=13)
    add_centered(doc, "ĐỒ ÁN TỐT NGHIỆP", size=22, bold=True, space_after=18)
    add_centered(doc, "ĐỀ TÀI:", size=14, bold=True, space_after=8)
    add_centered(doc,
                 "XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ GEAR SHOP "
                 "BÁN LINH KIỆN MÁY TÍNH",
                 size=18, bold=True, space_after=36)
    for _ in range(3):
        add_centered(doc, "", size=13)
    add_centered(doc, "Sinh viên thực hiện : Nguyễn Ngọc Hải", size=13, space_after=4)
    add_centered(doc, "Mã số sinh viên     : [MSSV: ...]", size=13, space_after=4)
    add_centered(doc, "Lớp                 : [Lớp: ...]", size=13, space_after=4)
    add_centered(doc, "Giảng viên hướng dẫn: [GVHD: TS. ...]", size=13, space_after=24)
    add_centered(doc, "", size=13)
    add_centered(doc, "Năm 2025", size=14, bold=True)
    page_break(doc)


def build_front_matter(doc):
    add_heading(doc, "LỜI CAM ĐOAN", level=1)
    add_paragraph(doc,
        "Tôi xin cam đoan đồ án tốt nghiệp với đề tài “Xây dựng website "
        "thương mại điện tử Gear Shop bán linh kiện máy tính” là công "
        "trình nghiên cứu của bản thân tôi dưới sự hướng dẫn của giảng "
        "viên [GVHD: TS. ...]. Toàn bộ mã nguồn, nội dung phân tích, "
        "thiết kế và triển khai trình bày trong báo cáo đều do tôi tự "
        "thực hiện. Các tài liệu tham khảo được trích dẫn đầy đủ trong "
        "danh mục tài liệu tham khảo. Nếu phát hiện có bất kỳ sự sao "
        "chép không hợp lệ nào, tôi xin chịu hoàn toàn trách nhiệm "
        "trước Khoa và Nhà trường.")
    add_paragraph(doc, "Hà Nội, ngày … tháng … năm 2025",
                  align=WD_ALIGN_PARAGRAPH.RIGHT, first_line_indent=0)
    add_paragraph(doc, "Sinh viên thực hiện",
                  align=WD_ALIGN_PARAGRAPH.RIGHT, first_line_indent=0, bold=True)
    add_paragraph(doc, "Nguyễn Ngọc Hải",
                  align=WD_ALIGN_PARAGRAPH.RIGHT, first_line_indent=0, bold=True)
    page_break(doc)

    add_heading(doc, "LỜI CẢM ƠN", level=1)
    add_paragraph(doc,
        "Trước hết, em xin gửi lời cảm ơn chân thành và sâu sắc nhất "
        "tới giảng viên hướng dẫn [GVHD: TS. ...] đã tận tình chỉ bảo, "
        "định hướng và góp ý cho em trong suốt quá trình thực hiện đồ án. "
        "Em cũng xin gửi lời cảm ơn đến quý thầy cô [Khoa CNTT] – "
        "[Tên trường] đã truyền đạt cho em những kiến thức nền tảng "
        "vững chắc về lập trình, cơ sở dữ liệu, công nghệ web và phát "
        "triển phần mềm trong những năm học vừa qua.")
    add_paragraph(doc,
        "Em xin cảm ơn gia đình, bạn bè đã luôn động viên, hỗ trợ về "
        "tinh thần và vật chất giúp em hoàn thành đồ án đúng hạn. "
        "Do thời gian và kiến thức còn hạn chế, đồ án không tránh khỏi "
        "thiếu sót. Em rất mong nhận được những ý kiến đóng góp quý báu "
        "từ quý thầy cô và các bạn để hoàn thiện đề tài hơn trong "
        "tương lai.")
    add_paragraph(doc, "Em xin chân thành cảm ơn!",
                  align=WD_ALIGN_PARAGRAPH.CENTER, first_line_indent=0, italic=True)
    page_break(doc)

    add_heading(doc, "MỤC LỤC", level=1)
    toc = [
        "LỜI CAM ĐOAN",
        "LỜI CẢM ƠN",
        "DANH MỤC HÌNH ẢNH",
        "DANH MỤC BẢNG BIỂU",
        "DANH MỤC THUẬT NGỮ VIẾT TẮT",
        "CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI VÀ CƠ SỞ LÝ THUYẾT",
        "    1.1 Lý do chọn đề tài",
        "    1.2 Mục tiêu và phạm vi đề tài",
        "    1.3 Đối tượng nghiên cứu",
        "    1.4 Phương pháp nghiên cứu",
        "    1.5 Cơ sở lý thuyết",
        "    1.6 Giới thiệu công nghệ sử dụng",
        "CHƯƠNG 2: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG",
        "    2.1 Khảo sát hiện trạng và yêu cầu",
        "    2.2 Yêu cầu chức năng",
        "    2.3 Yêu cầu phi chức năng",
        "    2.4 Biểu đồ Use-case",
        "    2.5 Thiết kế cơ sở dữ liệu (ERD)",
        "    2.6 Kiến trúc tổng thể hệ thống",
        "    2.7 Thiết kế API",
        "    2.8 Thiết kế giao diện người dùng",
        "CHƯƠNG 3: CÀI ĐẶT VÀ TRIỂN KHAI",
        "    3.1 Môi trường phát triển",
        "    3.2 Cấu trúc thư mục dự án",
        "    3.3 Cài đặt backend",
        "    3.4 Cài đặt frontend",
        "    3.5 Tích hợp AI chat",
        "    3.6 Triển khai bằng Docker",
        "    3.7 Kiểm thử hệ thống",
        "    3.8 Kết quả đạt được",
        "CHƯƠNG 4: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN",
        "    4.1 Kết quả đạt được",
        "    4.2 Hạn chế",
        "    4.3 Hướng phát triển",
        "TÀI LIỆU THAM KHẢO",
    ]
    for line in toc:
        add_paragraph(doc, line, first_line_indent=0, space_after=2, line_spacing=1.3)
    page_break(doc)

    add_heading(doc, "DANH MỤC HÌNH ẢNH", level=1)
    figs = [
        "Hình 2.1. Sơ đồ Use-case tổng quát hệ thống Gear Shop",
        "Hình 2.2. Sơ đồ thực thể – liên kết (ERD) cơ sở dữ liệu",
        "Hình 2.3. Kiến trúc tổng thể 3 lớp Client – API – Database",
        "Hình 2.4. Sitemap giao diện website",
        "Hình 3.1. Cấu trúc thư mục dự án",
        "Hình 3.2. Giao diện trang chủ Gear Shop",
        "Hình 3.3. Giao diện chi tiết sản phẩm",
        "Hình 3.4. Giao diện giỏ hàng và thanh toán",
        "Hình 3.5. Giao diện quản trị (Admin Dashboard)",
        "Hình 3.6. Giao diện chat AI tư vấn sản phẩm",
    ]
    for f in figs:
        add_paragraph(doc, f, first_line_indent=0, space_after=2)

    add_heading(doc, "DANH MỤC BẢNG BIỂU", level=1)
    tabs = [
        "Bảng 2.1. Danh sách yêu cầu chức năng theo nhóm người dùng",
        "Bảng 2.2. Danh sách bảng dữ liệu chính trong CSDL",
        "Bảng 2.3. Danh sách các API endpoint chính",
        "Bảng 3.1. Danh sách công cụ và phiên bản môi trường phát triển",
        "Bảng 3.2. Kịch bản kiểm thử các luồng nghiệp vụ chính",
    ]
    for t in tabs:
        add_paragraph(doc, t, first_line_indent=0, space_after=2)

    add_heading(doc, "DANH MỤC THUẬT NGỮ VIẾT TẮT", level=1)
    add_table(doc,
              ["Viết tắt", "Tiếng Anh", "Tiếng Việt"],
              [
                  ["TMĐT", "E-commerce", "Thương mại điện tử"],
                  ["API", "Application Programming Interface", "Giao diện lập trình ứng dụng"],
                  ["REST", "Representational State Transfer", "Kiến trúc trao đổi trạng thái biểu diễn"],
                  ["JWT", "JSON Web Token", "Mã xác thực phiên bằng JSON"],
                  ["SPA", "Single Page Application", "Ứng dụng web một trang"],
                  ["ORM", "Object Relational Mapping", "Ánh xạ đối tượng – quan hệ"],
                  ["LLM", "Large Language Model", "Mô hình ngôn ngữ lớn"],
                  ["RAG", "Retrieval-Augmented Generation", "Sinh văn bản có truy hồi tri thức"],
                  ["CSDL", "Database", "Cơ sở dữ liệu"],
                  ["UI/UX", "User Interface / User Experience", "Giao diện / Trải nghiệm người dùng"],
              ])
    page_break(doc)


def main():
    doc = Document()
    setup_document(doc)
    add_page_number(doc)

    build_cover(doc)
    build_front_matter(doc)
    build_chapter_1(doc)
    build_chapter_2(doc)
    build_chapter_3(doc)
    build_chapter_4(doc)
    build_references(doc)

    doc.save(OUTPUT_FILE)
    # Estimate page count by paragraph count (rough); real count must be opened in Word
    n_paragraphs = len(doc.paragraphs)
    est_pages = max(1, n_paragraphs // 18)
    print(f"\u2705 \u0110\u00e3 t\u1ea1o file: {OUTPUT_FILE} (~{est_pages} trang \u01b0\u1edbc t\u00ednh)")


if __name__ == "__main__":
    main()
