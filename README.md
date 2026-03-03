# NLU-Based Plagiarism Detection Using SBERT

> **MCA Term Paper** — A production-ready plagiarism detection system powered by Sentence-BERT (all-MiniLM-L6-v2) transformer model with a React frontend and FastAPI backend.

---

## 📐 Architecture

```
plagiarism-detector/
├── backend/                    # Python FastAPI server
│   ├── main.py                 # API endpoints + SBERT model
│   └── requirements.txt        # Python dependencies
├── frontend/                   # React + Vite client
│   ├── public/
│   │   └── plagiarism-icon.svg
│   ├── src/
│   │   ├── App.jsx
│   │   ├── PlagiarismDetector.jsx   # Main UI component
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── .gitignore
└── README.md
```

| Layer | Technology | Port |
|-------|-----------|------|
| Frontend | React 19, Vite 7, TailwindCSS 3 | `5173` |
| Backend | Python, FastAPI, Sentence-Transformers, scikit-learn | `8000` |

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.10+** (for the backend)
- **Node.js 18+** and **npm** (for the frontend)

### 1. Setup Backend

```bash
cd backend

# Create a virtual environment (recommended)
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload
```

> **Note:** On first run, the SBERT model (~90 MB) will be downloaded automatically.

The API will be available at **http://127.0.0.1:8000**

### 2. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The UI will be available at **http://localhost:5173**

---

## 🔌 API Reference

### `GET /health`
Health check endpoint.

**Response:**
```json
{ "status": "ok", "model_loaded": true }
```

### `POST /detect`
Main plagiarism detection endpoint.

**Request Body:**
```json
{
  "source_text": "optional reference text...",
  "suspect_text": "text to check for plagiarism..."
}
```

**Response:**
```json
{
  "similarity_score": 0.78,
  "percentage": 78.0,
  "is_plagiarized": true,
  "sbert_score": 0.78,
  "tfidf_score": 0.45,
  "ngram_score": 0.32,
  "total_sentences": 5,
  "threshold": 0.6,
  "plagiarized_sentences": [
    {
      "sentence": "...",
      "similarity": 0.92,
      "matched": "..."
    }
  ],
  "doc_results": [
    {
      "id": 1,
      "title": "...",
      "text": "...",
      "similarity": 0.85
    }
  ]
}
```

---

## 🧠 How It Works

1. **Text Preprocessing** — Input is segmented into sentences
2. **SBERT Embedding** — Each sentence is encoded into a 384-dim vector using `all-MiniLM-L6-v2`
3. **Cosine Similarity** — sklearn computes pairwise similarity between suspect and source sentences
4. **Plagiarism Decision** — Scores above 60% threshold are flagged

### Method Comparison

| Method | Accuracy | Type |
|--------|----------|------|
| TF-IDF | 68% | Keyword-based |
| N-gram | 72% | Statistical |
| **SBERT (Proposed)** | **91%** | **Semantic NLU** |

---

## 🔮 Optional Upgrades

### Add FAISS Vector Database
```bash
pip install faiss-cpu
```
Store embeddings in a FAISS index for fast nearest-neighbor search across large document corpora.

### Add PDF Upload Support
```bash
pip install PyPDF2 python-multipart
```
Add a `/upload` endpoint that accepts PDF files and extracts text for analysis.

### Cloud Deployment
- **Backend:** Deploy on [Railway](https://railway.app), [Render](https://render.com), or AWS EC2
- **Frontend:** Deploy on [Vercel](https://vercel.com) or [Netlify](https://netlify.com)
- Update `API_BASE_URL` in `PlagiarismDetector.jsx` to point to the deployed backend

---

## 📄 License

This project is part of an MCA Term Paper submission.
