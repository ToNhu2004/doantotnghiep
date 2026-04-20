from docx import Document
from docx.enum.text import WD_PARAGRAPH_ALIGNMENT
from docx.shared import Pt
from docx.oxml.ns import qn

OUT_PATH = "Mau_Do_An_Tot_Nghiep_4_Chuong.docx"


def set_default_font(doc: Document) -> None:
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(13)
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")


def add_center(doc: Document, text: str, bold: bool = False, size: int = 13) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
    r = p.add_run(text)
    r.bold = bold
    r.font.size = Pt(size)


def add_title(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(16)


def create_template() -> str:
    doc = Document()
    set_default_font(doc)

    # Cover page
    add_center(doc, "BỘ CÔNG THƯƠNG", True, 13)
    add_center(doc, "TRƯỜNG ĐẠI HỌC CÔNG NGHIỆP HÀ NỘI", True, 13)
    add_center(doc, "TRƯỜNG CÔNG NGHỆ THÔNG TIN VÀ TRUYỀN THÔNG", True, 13)
    add_center(doc, "KHOA CÔNG NGHỆ THÔNG TIN", True, 13)
    doc.add_paragraph("")
    doc.add_paragraph("")

    add_title(doc, "ĐỒ ÁN TỐT NGHIỆP ĐẠI HỌC")
    add_center(doc, "Ngành: [Điền ngành học]", True, 13)
    doc.add_paragraph("")

    p = doc.add_paragraph()
    p.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
    r = p.add_run("[TÊN ĐỀ TÀI ĐỒ ÁN TỐT NGHIỆP]")
    r.bold = True
    r.font.size = Pt(14)

    doc.add_paragraph("")
    doc.add_paragraph("")

    for line in [
        "Giảng viên hướng dẫn (GVHD): [Họ và tên]",
        "Sinh viên thực hiện: [Họ và tên]",
        "Mã sinh viên (MSSV): [MSSV]",
        "Lớp: [Lớp]",
        "Khóa: [Khóa học]",
    ]:
        p = doc.add_paragraph(line)
        p.alignment = WD_PARAGRAPH_ALIGNMENT.LEFT

    add_center(doc, "Hà Nội, tháng [..] năm [20..]", False, 13)
    doc.add_page_break()

    # Acknowledgement
    doc.add_heading("LỜI CẢM ƠN", level=1)
    doc.add_paragraph(
        "[Viết lời cảm ơn tới nhà trường, khoa, giảng viên hướng dẫn, gia đình và bạn bè đã hỗ trợ trong quá trình thực hiện đồ án.]"
    )
    doc.add_paragraph("Hà Nội, ngày [..] tháng [..] năm [20..]")
    doc.add_paragraph("Sinh viên thực hiện")
    doc.add_paragraph("[Ký và ghi rõ họ tên]")
    doc.add_page_break()

    # TOC
    doc.add_heading("MỤC LỤC", level=1)
    doc.add_paragraph(
        "[Trong Microsoft Word: vào References -> Table of Contents để tạo mục lục tự động từ các tiêu đề Heading.]"
    )
    doc.add_page_break()

    # Introduction
    doc.add_heading("MỞ ĐẦU", level=1)
    doc.add_paragraph("1. Lý do chọn đề tài: [Trình bày bối cảnh, vấn đề thực tiễn và động lực nghiên cứu.]")
    doc.add_paragraph("2. Mục tiêu nghiên cứu: [Nêu mục tiêu tổng quát và mục tiêu cụ thể của đề tài.]")
    doc.add_paragraph(
        "3. Đối tượng và phạm vi nghiên cứu: [Nêu đối tượng, phạm vi nội dung, không gian và thời gian.]"
    )
    doc.add_paragraph("4. Phương pháp nghiên cứu: [Nêu các phương pháp sử dụng trong đồ án.]")
    doc.add_paragraph("5. Cấu trúc đề tài: [Mô tả tóm tắt 4 chương chính.]")
    doc.add_page_break()

    # Chapter 1
    doc.add_heading("CHƯƠNG 1. [TÊN CHƯƠNG 1]", level=1)
    doc.add_heading("1.1. [Mục 1.1]", level=2)
    doc.add_paragraph("[Nội dung mục 1.1]")
    doc.add_heading("1.2. [Mục 1.2]", level=2)
    doc.add_paragraph("[Nội dung mục 1.2]")
    doc.add_heading("1.3. [Mục 1.3]", level=2)
    doc.add_paragraph("[Nội dung mục 1.3]")
    doc.add_heading("1.4. [Mục 1.4]", level=2)
    doc.add_paragraph("[Nội dung mục 1.4]")
    doc.add_page_break()

    # Chapter 2
    doc.add_heading("CHƯƠNG 2. [TÊN CHƯƠNG 2]", level=1)
    doc.add_heading("2.1. [Mục 2.1]", level=2)
    doc.add_paragraph("[Nội dung mục 2.1]")
    doc.add_heading("2.2. [Mục 2.2]", level=2)
    doc.add_paragraph("[Nội dung mục 2.2]")
    doc.add_heading("2.3. [Mục 2.3]", level=2)
    doc.add_paragraph("[Nội dung mục 2.3]")
    doc.add_heading("2.4. [Mục 2.4]", level=2)
    doc.add_paragraph("[Nội dung mục 2.4]")
    doc.add_page_break()

    # Chapter 3
    doc.add_heading("CHƯƠNG 3. [TÊN CHƯƠNG 3]", level=1)
    doc.add_heading("3.1. [Mục 3.1]", level=2)
    doc.add_paragraph("[Nội dung mục 3.1]")
    doc.add_heading("3.2. [Mục 3.2]", level=2)
    doc.add_paragraph("[Nội dung mục 3.2]")
    doc.add_heading("3.3. [Mục 3.3]", level=2)
    doc.add_paragraph("[Nội dung mục 3.3]")
    doc.add_heading("3.4. [Mục 3.4]", level=2)
    doc.add_paragraph("[Nội dung mục 3.4]")
    doc.add_page_break()

    # Chapter 4
    doc.add_heading("CHƯƠNG 4. [TÊN CHƯƠNG 4]", level=1)
    doc.add_heading("4.1. [Mục 4.1]", level=2)
    doc.add_paragraph("[Nội dung mục 4.1]")
    doc.add_heading("4.2. [Mục 4.2]", level=2)
    doc.add_paragraph("[Nội dung mục 4.2]")
    doc.add_heading("4.3. [Mục 4.3]", level=2)
    doc.add_paragraph("[Nội dung mục 4.3]")
    doc.add_heading("4.4. [Mục 4.4]", level=2)
    doc.add_paragraph("[Nội dung mục 4.4]")
    doc.add_page_break()

    # Conclusion
    doc.add_heading("KẾT LUẬN", level=1)
    doc.add_paragraph("[Tóm tắt kết quả đạt được, hạn chế và hướng phát triển trong tương lai.]")
    doc.add_page_break()

    # References
    doc.add_heading("TÀI LIỆU THAM KHẢO", level=1)
    doc.add_paragraph("[1] Tên tác giả, Tên tài liệu, Nhà xuất bản/Tạp chí, năm.")
    doc.add_paragraph("[2] ...")

    doc.save(OUT_PATH)
    return OUT_PATH


if __name__ == "__main__":
    output = create_template()
    print(f"CREATED: {output}")
