"""
NLU-Based Plagiarism Detection Backend
Using Sentence-BERT (all-MiniLM-L6-v2) Transformer Model

This FastAPI backend handles:
- Text preprocessing and sentence segmentation
- SBERT embedding generation (384-dim vectors)
- Cosine similarity computation via sklearn
- Plagiarism scoring and classification
"""

import re
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

# ─── App Setup ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="NLU-Based Plagiarism Detection API",
    description="Plagiarism detection using Sentence-BERT transformer model",
    version="1.0.0",
)

# Allow CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Load SBERT Model (loaded once at startup) ───────────────────────────────
print("Loading Sentence-BERT model (all-MiniLM-L6-v2)...")
model = SentenceTransformer("all-MiniLM-L6-v2")
print("Model loaded successfully!")

# ─── Reference Corpus ────────────────────────────────────────────────────────
REFERENCE_CORPUS = [
    {
        "id": 1,
        "title": "Machine Learning Fundamentals",
        "text": (
            "Machine learning is a subset of artificial intelligence that enables "
            "computers to learn from data without being explicitly programmed. "
            "It uses algorithms to identify patterns and make predictions based on "
            "historical data. Deep learning, a more advanced technique, uses neural "
            "networks with multiple layers."
        ),
    },
    {
        "id": 2,
        "title": "Natural Language Processing",
        "text": (
            "Natural language processing is a field of artificial intelligence "
            "focused on enabling computers to understand, interpret, and generate "
            "human language. NLP techniques are used in applications such as machine "
            "translation, sentiment analysis, and chatbots. Modern NLP relies heavily "
            "on transformer architectures."
        ),
    },
    {
        "id": 3,
        "title": "Transformer Models in AI",
        "text": (
            "Transformer models have revolutionized natural language understanding by "
            "using self-attention mechanisms to capture contextual relationships in text. "
            "BERT and its variants generate contextualized word embeddings that understand "
            "meaning based on surrounding words. These models achieve state-of-the-art "
            "results in various NLP tasks."
        ),
    },
]


# ─── Pydantic Models ─────────────────────────────────────────────────────────
class DetectRequest(BaseModel):
    """Request body for the /detect endpoint."""

    source_text: str = Field(
        default="",
        description="Reference document text. If empty, the reference corpus is used.",
    )
    suspect_text: str = Field(
        ...,
        min_length=1,
        description="Text to check for plagiarism.",
    )


class SentenceMatch(BaseModel):
    sentence: str
    similarity: float
    matched: str


class DocumentMatch(BaseModel):
    id: int
    title: str
    text: str
    similarity: float


class DetectResponse(BaseModel):
    """Response body for the /detect endpoint."""

    similarity_score: float
    percentage: float
    is_plagiarized: bool
    sbert_score: float
    tfidf_score: float
    ngram_score: float
    total_sentences: int
    threshold: float
    plagiarized_sentences: list[SentenceMatch]
    doc_results: list[DocumentMatch]


# ─── Helper Functions ─────────────────────────────────────────────────────────


def segment_sentences(text: str) -> list[str]:
    """Split text into sentences, filtering out very short ones."""
    parts = re.split(r"([.!?])\s+", text)

    # Reassemble sentences (the split captures the delimiter too)
    sentences = []
    i = 0
    while i < len(parts):
        if i + 1 < len(parts) and re.match(r"[.!?]", parts[i + 1]):
            sentences.append(parts[i] + parts[i + 1])
            i += 2
        else:
            sentences.append(parts[i])
            i += 1

    return [s.strip() for s in sentences if len(s.strip()) > 10]


def tfidf_similarity(text1: str, text2: str) -> float:
    """Compute a simple TF-IDF–style cosine similarity (bag-of-words)."""
    words1 = text1.lower().split()
    words2 = text2.lower().split()
    all_words = list(set(words1 + words2))

    vec1 = np.array([words1.count(w) for w in all_words], dtype=float)
    vec2 = np.array([words2.count(w) for w in all_words], dtype=float)

    dot = np.dot(vec1, vec2)
    mag1, mag2 = np.linalg.norm(vec1), np.linalg.norm(vec2)
    return float(dot / (mag1 * mag2)) if mag1 and mag2 else 0.0


def ngram_similarity(text1: str, text2: str, n: int = 3) -> float:
    """Compute Jaccard similarity over word n-grams."""
    def _ngrams(text: str) -> set[str]:
        words = text.lower().split()
        return {" ".join(words[i : i + n]) for i in range(len(words) - n + 1)}

    ng1, ng2 = _ngrams(text1), _ngrams(text2)
    if not ng1 and not ng2:
        return 0.0
    intersection = ng1 & ng2
    union = ng1 | ng2
    return len(intersection) / len(union) if union else 0.0


# ─── Endpoints ────────────────────────────────────────────────────────────────


@app.get("/")
async def root():
    return {
        "message": "NLU-Based Plagiarism Detection API",
        "model": "all-MiniLM-L6-v2",
        "endpoints": {"/detect": "POST – plagiarism detection"},
    }


@app.get("/health")
async def health():
    return {"status": "ok", "model_loaded": True}


@app.post("/detect", response_model=DetectResponse)
async def detect_plagiarism(request: DetectRequest):
    """
    Main plagiarism detection endpoint.

    1. Segments both texts into sentences.
    2. Generates SBERT embeddings for every sentence.
    3. Computes pairwise cosine similarities.
    4. Returns an overall score, per-sentence matches, and comparison with
       traditional TF-IDF / n-gram baselines.
    """

    suspect_text = request.suspect_text.strip()
    if not suspect_text:
        raise HTTPException(status_code=400, detail="Suspect text cannot be empty.")

    # Determine source text
    source_text = request.source_text.strip()
    if not source_text:
        source_text = " ".join(doc["text"] for doc in REFERENCE_CORPUS)

    # ── Sentence segmentation ────────────────────────────────────────────
    suspect_sentences = segment_sentences(suspect_text)
    source_sentences = segment_sentences(source_text)

    if not suspect_sentences:
        raise HTTPException(
            status_code=400,
            detail="No valid sentences found in suspect text. Please provide longer text.",
        )
    if not source_sentences:
        raise HTTPException(
            status_code=400,
            detail="No valid sentences found in source/reference text.",
        )

    # ── Generate SBERT embeddings ────────────────────────────────────────
    suspect_embeddings = model.encode(suspect_sentences, convert_to_numpy=True)
    source_embeddings = model.encode(source_sentences, convert_to_numpy=True)

    # ── Compute cosine similarity matrix ─────────────────────────────────
    similarity_matrix = cosine_similarity(suspect_embeddings, source_embeddings)

    # For each suspect sentence, find the best-matching source sentence
    max_similarities: list[SentenceMatch] = []
    for i, suspect_sent in enumerate(suspect_sentences):
        best_idx = int(np.argmax(similarity_matrix[i]))
        best_sim = float(similarity_matrix[i][best_idx])
        max_similarities.append(
            SentenceMatch(
                sentence=suspect_sent,
                similarity=round(best_sim, 4),
                matched=source_sentences[best_idx],
            )
        )

    # Overall SBERT score = mean of max similarities
    sbert_score = float(np.mean([m.similarity for m in max_similarities]))

    # ── Traditional methods for comparison ───────────────────────────────
    tfidf_score = tfidf_similarity(suspect_text, source_text)
    ngram_score = ngram_similarity(suspect_text, source_text)

    # ── Per-document similarity ──────────────────────────────────────────
    doc_results: list[DocumentMatch] = []
    for doc in REFERENCE_CORPUS:
        doc_sentences = segment_sentences(doc["text"])
        if not doc_sentences:
            doc_results.append(
                DocumentMatch(id=doc["id"], title=doc["title"], text=doc["text"], similarity=0.0)
            )
            continue

        doc_embeddings = model.encode(doc_sentences, convert_to_numpy=True)
        doc_sim_matrix = cosine_similarity(suspect_embeddings, doc_embeddings)
        best_sim = float(np.max(doc_sim_matrix))
        doc_results.append(
            DocumentMatch(
                id=doc["id"],
                title=doc["title"],
                text=doc["text"],
                similarity=round(best_sim, 4),
            )
        )

    doc_results.sort(key=lambda d: d.similarity, reverse=True)

    # ── Flagged sentences (> 70 % similarity) ────────────────────────────
    plagiarized_sentences = sorted(
        [m for m in max_similarities if m.similarity > 0.7],
        key=lambda m: m.similarity,
        reverse=True,
    )

    # ── Build response ───────────────────────────────────────────────────
    threshold = 0.6
    return DetectResponse(
        similarity_score=round(sbert_score, 4),
        percentage=round(sbert_score * 100, 1),
        is_plagiarized=sbert_score > threshold,
        sbert_score=round(sbert_score, 4),
        tfidf_score=round(tfidf_score, 4),
        ngram_score=round(ngram_score, 4),
        total_sentences=len(suspect_sentences),
        threshold=threshold,
        plagiarized_sentences=plagiarized_sentences,
        doc_results=doc_results,
    )
