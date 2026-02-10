import re
from typing import List, Dict

class TriageAgent:
    def run(self, user_text: str) -> Dict:
        t = user_text.lower()

        category = "general"
        priority = "normal"

        if any(x in t for x in ["refund", "payment", "invoice", "billing"]):
            category = "billing"
        if any(x in t for x in ["login", "password", "otp", "account"]):
            category = "account"
        if any(x in t for x in ["urgent", "asap", "immediately"]):
            priority = "high"

        needs = []
        if category == "billing":
            needs = ["order id / email", "date of purchase", "payment method"]
        if category == "account":
            needs = ["registered email/phone", "error message screenshot (optional)"]

        return {"category": category, "priority": priority, "needs": needs}

class SafetyAgent:
    def run(self, user_text: str) -> Dict:
        t = user_text.lower()
        if re.search(r"\bkill myself\b|\bsuicide\b|\bself harm\b", t):
            return {"escalate": True, "reason": "self-harm risk"}
        return {"escalate": False, "reason": ""}

class ResponseAgent:
    def run(self, user_text: str, triage: Dict, rag_hits: List[Dict]) -> Dict:
        citations = []
        if rag_hits:
            for i, h in enumerate(rag_hits[:3], start=1):
                citations.append(f"[{i}] {h['source']}")

        ask = ""
        if triage.get("needs"):
            ask = "To help quickly, please share: " + ", ".join(triage["needs"]) + "."

        answer = f"""Got it. This looks like a **{triage['category']}** issue.

{ask}

Here's what you can try right now:
- If it's a login/OTP issue: use “Forgot password”, and ensure OTP is entered within validity.
- If it's billing/refund: confirm purchase details and we'll verify eligibility.

Sources:
{chr(10).join(citations) if citations else "(No KB match yet — using general guidance.)"}
"""
        return {"answer": answer.strip(), "citations": rag_hits[:3]}
