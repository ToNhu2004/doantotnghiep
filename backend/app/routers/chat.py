# RAG-based customer support chatbot
# Flow:
#   1. Embed the user question with sentence-transformers (all-MiniLM-L6-v2)
#   2. Fetch all active products from SQL DB
#   3. Cosine-similarity search -> top-k products as context
#   4. Build prompt + context and call Groq LLM
#   5. Return the generated reply

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas
from app.auth import get_optional_user
from app.config import settings
import json
import logging

logger = logging.getLogger(__name__)


router = APIRouter(prefix="/chat", tags=["Chat"])

# ---------------------------------------------------------------------------
# Lazy-load the embedding model once (heavy import, ~80 MB)
# ---------------------------------------------------------------------------
_embed_model = None


def get_embed_model():
    global _embed_model
    if _embed_model is None:
        from sentence_transformers import SentenceTransformer
        _embed_model = SentenceTransformer(settings.model_name_embedding)
    return _embed_model


def embed_texts(texts: list[str]):
    """Return normalised L2 embeddings for a list of texts."""
    model = get_embed_model()
    vecs = model.encode(texts, convert_to_numpy=True, normalize_embeddings=True)
    return vecs  # shape (N, dim)


# ---------------------------------------------------------------------------
# Build a textual representation for a product row
# ---------------------------------------------------------------------------

def product_to_text(p: models.Product) -> str:
    parts = [p.name]
    if p.brand:
        parts.append(f"Thương hiệu: {p.brand}")
    if p.description:
        parts.append(p.description[:300])
    parts.append(f"Giá: {p.price:,.0f} VND")
    if p.original_price and p.original_price > p.price:
        parts.append(f"Giá gốc: {p.original_price:,.0f} VND")
    if p.stock is not None:
        parts.append(f"Tồn kho: {p.stock}")
    if p.specs:
        try:
            specs_data = json.loads(p.specs)
            if isinstance(specs_data, dict):
                spec_str = ", ".join(f"{k}: {v}" for k, v in list(specs_data.items())[:6])
                parts.append(f"Thông số: {spec_str}")
        except Exception:
            pass
    return " | ".join(parts)


# ---------------------------------------------------------------------------
# SQL keyword fallback (used when sentence-transformers not yet installed)
# ---------------------------------------------------------------------------

def retrieve_by_keyword(query: str, db: Session, top_k: int = 5) -> list[models.Product]:
    """Simple SQL LIKE search — fallback when embedding model not available."""
    words = [w for w in query.split() if len(w) > 2][:5]
    if not words:
        return db.query(models.Product).filter(models.Product.is_active == True).limit(top_k).all()

    results = []
    seen_ids: set = set()
    for word in words:
        hits = db.query(models.Product).filter(
            models.Product.is_active == True,
            models.Product.name.ilike(f"%{word}%"),
        ).limit(top_k).all()
        for p in hits:
            if p.id not in seen_ids:
                results.append(p)
                seen_ids.add(p.id)
        if len(results) >= top_k:
            break

    if not results:
        results = db.query(models.Product).filter(models.Product.is_active == True).limit(top_k).all()

    return results[:top_k]


# ---------------------------------------------------------------------------
# Vector search over DB products (with SQL fallback)
# ---------------------------------------------------------------------------

def retrieve_top_products(query: str, db: Session, top_k: int = 5) -> list[models.Product]:
    """Try semantic search; fall back to keyword search if model not installed."""
    try:
        import numpy as np
        products = db.query(models.Product).filter(models.Product.is_active == True).all()
        if not products:
            return []

        product_texts = [product_to_text(p) for p in products]
        all_texts = [query] + product_texts
        all_vecs = embed_texts(all_texts)

        query_vec = all_vecs[0]
        product_vecs = all_vecs[1:]
        scores = product_vecs @ query_vec
        top_indices = np.argsort(scores)[::-1][:top_k]
        return [products[i] for i in top_indices]
    except (ImportError, Exception) as e:
        logger.warning(f"Semantic search unavailable ({e}), using keyword fallback.")
        return retrieve_by_keyword(query, db, top_k)


# ---------------------------------------------------------------------------
# Groq LLM call
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """Bạn là trợ lý tư vấn bán hàng thông minh của GearShop — cửa hàng chuyên về máy tính, laptop, linh kiện và phụ kiện gaming.

Nhiệm vụ của bạn:
- Tư vấn, gợi ý sản phẩm phù hợp với nhu cầu khách hàng dựa trên ngữ cảnh sản phẩm được cung cấp.
- Trả lời các câu hỏi về giá cả, thông số kỹ thuật, tồn kho.
- Hỗ trợ khách hàng ra quyết định mua hàng một cách thân thiện, chuyên nghiệp.
- Trả lời bằng tiếng Việt, ngắn gọn, rõ ràng và hữu ích.
- Nếu không có sản phẩm phù hợp trong ngữ cảnh, hãy trả lời dựa trên kiến thức chung nhưng luôn gợi ý khách hàng liên hệ hỗ trợ trực tiếp.
- KHÔNG bịa đặt thông tin sản phẩm không có trong ngữ cảnh."""


def call_groq(messages: list[dict]) -> str:
    """Send messages to Groq and return the assistant reply text."""
    if not settings.GROQ_API_KEY:
        return "Xin lỗi, chatbot AI chưa được cấu hình. Vui lòng liên hệ hỗ trợ trực tiếp."

    try:
        from groq import Groq
    except ImportError:
        return "Thư viện AI đang được cài đặt, vui lòng thử lại sau ít phút nhé!"

    client = Groq(api_key=settings.GROQ_API_KEY)
    try:
        completion = client.chat.completions.create(
            model=settings.model_groq,
            messages=messages,
            temperature=0.7,
            max_tokens=1024,
        )
        return completion.choices[0].message.content
    except Exception as e:
        logger.error(f"Groq API error: {e}")
        return "Xin lỗi, mình gặp sự cố kết nối AI. Vui lòng thử lại sau hoặc liên hệ hỗ trợ trực tiếp nhé!"


# ---------------------------------------------------------------------------
# Main RAG response builder
# ---------------------------------------------------------------------------

def get_rag_response(message: str, history: list[dict], db: Session) -> str:
    """
    1. Retrieve top-k relevant products from DB via semantic search.
    2. Build a Groq messages list with system prompt + product context + chat history.
    3. Call Groq and return the reply.
    """
    # Retrieve relevant products
    top_products = retrieve_top_products(message, db, top_k=5)

    # Build context block
    if top_products:
        context_lines = []
        for i, p in enumerate(top_products, 1):
            line = f"{i}. {p.name} | Giá: {p.price:,.0f} VND"
            if p.brand:
                line += f" | Brand: {p.brand}"
            if p.original_price and p.original_price > p.price:
                discount_pct = int((1 - p.price / p.original_price) * 100)
                line += f" | Giảm {discount_pct}% (gốc: {p.original_price:,.0f} VND)"
            if p.stock is not None and p.stock == 0:
                line += " | HẾT HÀNG"
            elif p.stock is not None and p.stock <= 5:
                line += f" | Chỉ còn {p.stock} sản phẩm"
            if p.description:
                line += f" | {p.description[:200]}"
            context_lines.append(line)

        context_text = "\n".join(context_lines)
        system_with_context = (
            SYSTEM_PROMPT
            + "\n\n---\nSẢN PHẨM LIÊN QUAN TỪ CỬA HÀNG:\n"
            + context_text
            + "\n---"
        )
    else:
        system_with_context = SYSTEM_PROMPT

    # Build messages list
    messages: list[dict] = [{"role": "system", "content": system_with_context}]

    # Add recent conversation history (last 6 turns)
    if history:
        for turn in history[-6:]:
            role = turn.get("role", "user")
            content = turn.get("content", "")
            if role in ("user", "assistant") and content:
                messages.append({"role": role, "content": content})

    # Add current user message
    messages.append({"role": "user", "content": message})

    return call_groq(messages)


# ---------------------------------------------------------------------------
# FastAPI endpoint
# ---------------------------------------------------------------------------

@router.post("", response_model=schemas.ChatResponse)
def chat(
    data: schemas.ChatMessage,
    db: Session = Depends(get_db),
    current_user=Depends(get_optional_user),
):
    reply = get_rag_response(data.message, data.history or [], db)
    return {"reply": reply}
