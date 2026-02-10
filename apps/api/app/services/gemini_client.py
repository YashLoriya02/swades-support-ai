import os
import json
from typing import Any, Dict, Optional
from dotenv import load_dotenv
from google import genai

load_dotenv()

class GeminiClient:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError("Missing GEMINI_API_KEY in environment.")
        self.client = genai.Client(api_key=api_key)
        self.model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    def _safe_json(self, text: str) -> Dict[str, Any]:
        """
        Gemini sometimes wraps JSON in markdown fences. This strips them safely.
        """
        t = text.strip()
        if t.startswith("```"):
            t = t.split("```", 2)[1] if "```" in t else t
        t = t.strip()

        if t.lower().startswith("json"):
            t = t[4:].strip()
        return json.loads(t)

    def generate_text(self, prompt: str, system: Optional[str] = None) -> str:
        contents = []
        if system:
            contents.append({"role": "user", "parts": [{"text": f"SYSTEM:\n{system}"}]})
        contents.append({"role": "user", "parts": [{"text": prompt}]})

        resp = self.client.models.generate_content(
            model=self.model,
            contents=contents,
        )
        return resp.text or ""

    def generate_json(self, prompt: str, system: Optional[str] = None) -> Dict[str, Any]:
        text = self.generate_text(prompt=prompt, system=system)
        return self._safe_json(text)
