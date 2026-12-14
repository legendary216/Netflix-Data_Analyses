# venv\Scripts\activate
# python -m uvicorn main:app --reload --port 8000


import json
from pathlib import Path
from typing import Optional

import joblib
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.metrics.pairwise import linear_kernel

BASE = Path(__file__).parent

# ---------- load everything once, when the server starts ----------
classifier = joblib.load(BASE / "type_classifier.joblib")
bundle = joblib.load(BASE / "recommender.joblib")
tfidf = bundle["tfidf"]
matrix = bundle["matrix"]
rec = bundle["titles"].reset_index(drop=True)
title_lower = rec["title"].str.lower()
all_titles = json.loads((BASE / "titles.json").read_text(encoding="utf-8"))

app = FastAPI(title="Netflix Analytics API")

# lets the web page (localhost:3000) call this server (localhost:8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- request shapes ----------
class DescriptionIn(BaseModel):
    description: str


class TitleIn(BaseModel):
    title: str
    n: int = 5


class TextIn(BaseModel):
    text: str
    n: int = 5
    only_type: Optional[str] = None   # "Movie", "TV Show" or None


# ---------- helpers ----------
def clamp(n):
    return max(1, min(int(n), 10))


def to_items(indices, sims):
    items = []
    for i in indices:
        row = rec.iloc[int(i)]
        items.append({
            "title": row["title"],
            "type": row["type"],
            "release_year": int(row["release_year"]),
            "genres": row["listed_in"],
            "country": row["country"],
            "description": row["description"],
            "similarity": round(float(sims[i]), 3),
        })
    return items


# ---------- endpoints ----------
@app.get("/health")
def health():
    return {"status": "ok", "titles_in_data": len(rec)}


@app.get("/titles")
def titles():
    return all_titles


@app.post("/predict-type")
def predict_type(body: DescriptionIn):
    text = body.description.strip()
    if len(text) < 10:
        return {"error": "Please type a longer description (at least 10 characters)."}
    probs = classifier.predict_proba([text])[0]
    classes = list(classifier.classes_)
    best = int(probs.argmax())
    return {
        "prediction": classes[best],
        "probabilities": {c: round(float(p), 3) for c, p in zip(classes, probs)},
    }


@app.post("/recommend")
def recommend(body: TitleIn):
    q = body.title.strip().lower()
    hits = rec.index[title_lower == q]
    if len(hits) == 0:
        close = rec[title_lower.str.contains(q, regex=False)]["title"].head(5).tolist()
        return {"results": [], "message": f"'{body.title}' is not in the dataset.", "suggestions": close}
    i = int(hits[0])
    sims = linear_kernel(matrix[i], matrix).ravel()   
    #Calculates similarity between the selected title and every title in the dataset.
    sims[i] = -1                                   # leave out the title itself
    best = sims.argsort()[::-1][:clamp(body.n)]
    return {"results": to_items(best, sims), "message": "ok", "suggestions": []}


@app.post("/recommend-text")
def recommend_text(body: TextIn):
    text = body.text.strip()
    if not text:
        return {"results": [], "message": "Please type a description or some keywords."}
    q = tfidf.transform([text])
    if q.nnz == 0:
        return {"results": [], "message": "None of these words appear in the catalogue. Try different keywords."}
    sims = linear_kernel(q, matrix).ravel()
    if body.only_type in ("Movie", "TV Show"):
        sims[(rec["type"] != body.only_type).values] = -1
    best = [i for i in sims.argsort()[::-1][:clamp(body.n)] if sims[i] > 0]
    if not best:
        return {"results": [], "message": "No similar titles found. Try more descriptive words."}
    return {"results": to_items(best, sims), "message": "ok"}