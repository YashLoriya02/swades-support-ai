from typing import Dict, List
from app.services.gemini_client import GeminiClient

ROUTER_SYSTEM = """
You are a strict router agent for a support system.
Return ONLY valid JSON. No markdown. No extra text.

Schema:
{
  "category": "billing|account|technical|security|general",
  "priority": "low|normal|high|urgent",
  "needs": ["string", ...],
  "actions": ["kb_retrieve", "ask_clarifying", "draft_answer"],
  "reason": "short"
}

Rules:
- If user mentions payment/refund/invoice -> billing
- login/otp/password/account locked -> account
- bug/crash/error/api -> technical
- hacked/phishing/unauthorized -> security (priority at least high)
- choose needs minimally (max 4)
- actions should usually include kb_retrieve + draft_answer
"""

WRITER_SYSTEM = """
You are a senior support agent.
Write a crisp, helpful response.
- Start with one-line understanding
- Ask for missing info (only what is necessary)
- Give step-by-step fix
- Cite KB sources if provided
- Keep it professional and concise
"""

COMPRESS_SYSTEM = """
Summarize the conversation into a short internal case summary for support agents.
Return plain text only. Keep under 1200 characters.
Include:
- issue
- user intent
- key facts
- what already tried
- what is needed next
"""

class RouterAgentGemini:
    def __init__(self, g: GeminiClient):
        self.g = g

    def run(self, user_text: str) -> Dict:
        prompt = f"""
User message:
{user_text}

Return JSON using the schema.
"""
        return self.g.generate_json(prompt, system=ROUTER_SYSTEM)

class WriterAgentGemini:
    def __init__(self, g: GeminiClient):
        self.g = g

    def run(self, user_text: str, route: Dict, rag_hits: List[Dict], case_summary: str) -> Dict:
        sources = []
        for i, h in enumerate(rag_hits[:3], start=1):
            sources.append(f"[{i}] {h['source']}")

        kb_block = "\n\n".join([f"KB HIT {i+1} ({h['source']}):\n{h['text']}" for i, h in enumerate(rag_hits[:3])]) \
            if rag_hits else "(No KB hits)"

        prompt = f"""
Ticket context summary (internal):
{case_summary or "(none)"}

Routing:
category={route.get("category")}
priority={route.get("priority")}
needs={route.get("needs")}

User message:
{user_text}

Knowledge base context:
{kb_block}

Write the final user-facing response now.
At the end add:
Sources: {", ".join(sources) if sources else "(none)"}.
"""
        answer = self.g.generate_text(prompt, system=WRITER_SYSTEM).strip()
        return {"answer": answer, "citations": rag_hits[:3]}

class CompactorAgentGemini:
    def __init__(self, g: GeminiClient):
        self.g = g

    def run(self, messages: List[Dict]) -> str:
        convo = "\n".join([f"{m['role'].upper()}: {m['content']}" for m in messages][-30:])
        prompt = f"Conversation:\n{convo}\n\nReturn the short case summary."
        return self.g.generate_text(prompt, system=COMPRESS_SYSTEM).strip()
