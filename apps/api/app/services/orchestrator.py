from typing import Dict, AsyncGenerator, List
from app.services.kb_index import KBIndex
from app.services.gemini_client import GeminiClient
from app.services.agents_gemini import RouterAgentGemini, WriterAgentGemini, CompactorAgentGemini
from app.services.agents import SafetyAgent

class Orchestrator:
    def __init__(self, kb: KBIndex):
        self.kb = kb
        self.g = GeminiClient()
        self.router = RouterAgentGemini(self.g)
        self.writer = WriterAgentGemini(self.g)
        self.compactor = CompactorAgentGemini(self.g)
        self.safety = SafetyAgent()

    async def run(self, user_text: str, history: List[Dict] | None = None) -> AsyncGenerator[Dict, None]:
        yield {"type": "trace", "agent": "Supervisor", "step": "thinking", "detail": "Understanding the request"}

        safety = self.safety.run(user_text)
        yield {"type": "trace", "agent": "Safety", "step": "check", "detail": f"Escalate={safety['escalate']} ({safety['reason']})"}

        if safety["escalate"]:
            msg = "I’m concerned about your safety. If you’re in immediate danger, contact local emergency services or a trusted person near you. If you share your country/city, I can suggest local crisis resources."
            yield {"type": "final", "answer": msg, "route": {"category": "general", "priority": "urgent"}, "citations": []}
            return

        route = self.router.run(user_text)
        yield {"type": "trace", "agent": "Router", "step": "route", "detail": f"category={route.get('category')} priority={route.get('priority')}"}

        case_summary = ""
        if history and len(history) > 12:
            yield {"type": "trace", "agent": "Context", "step": "compaction", "detail": "Compressing long conversation context"}
            case_summary = self.compactor.run(history)

        yield {"type": "trace", "agent": "KB", "step": "searching", "detail": "Retrieving relevant KB chunks"}
        hits = self.kb.search(user_text, k=4)
        yield {"type": "trace", "agent": "KB", "step": "retrieve", "detail": f"Found {len(hits)} relevant chunks"}

        yield {"type": "trace", "agent": "Writer", "step": "writing", "detail": "Drafting final response with citations"}
        drafted = self.writer.run(user_text, route, hits, case_summary)

        yield {"type": "final", "answer": drafted["answer"], "route": route, "citations": drafted["citations"]}
