import os, glob
import numpy as np
import faiss
from sentence_transformers import SentenceTransformer

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

class KBIndex:
    def __init__(self, kb_path: str):
        self.kb_path = kb_path
        self.embedder = SentenceTransformer(MODEL_NAME)
        self.index = None
        self.chunks = []
        self.vectors = None

    def _chunk_text(self, text: str, source: str, chunk_size=600):
        text = text.strip()
        out = []
        for i in range(0, len(text), chunk_size):
            chunk = text[i:i+chunk_size].strip()
            if chunk:
                out.append({"text": chunk, "source": source})
        return out

    def rebuild(self):
        self.chunks = []
        md_files = glob.glob(os.path.join(self.kb_path, "**/*.md"), recursive=True)
        for fp in md_files:
            with open(fp, "r", encoding="utf-8") as f:
                content = f.read()
            self.chunks.extend(self._chunk_text(content, source=os.path.basename(fp)))

        texts = [c["text"] for c in self.chunks] or ["(empty kb)"]
        vecs = self.embedder.encode(texts, normalize_embeddings=True)
        self.vectors = np.array(vecs, dtype="float32")

        dim = self.vectors.shape[1]
        self.index = faiss.IndexFlatIP(dim)
        self.index.add(self.vectors)

        return {"docs": len(md_files), "chunks": len(self.chunks)}

    def search(self, query: str, k=4):
        if not self.index or not self.chunks:
            return []
        qv = self.embedder.encode([query], normalize_embeddings=True).astype("float32")
        scores, idx = self.index.search(qv, k)
        results = []
        for s, i in zip(scores[0], idx[0]):
            if i == -1:
                continue
            c = self.chunks[int(i)]
            results.append({"score": float(s), "text": c["text"], "source": c["source"]})
        return results
