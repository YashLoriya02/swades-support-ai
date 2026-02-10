import os
from app.services.kb_index import KBIndex
from app.services.orchestrator import Orchestrator

_kb = None
_orch = None

def get_kb():
    global _kb
    if _kb is None:
        kb_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "kb"))
        _kb = KBIndex(kb_path)
        _kb.rebuild()
    return _kb

def get_orchestrator():
    global _orch
    if _orch is None:
        _orch = Orchestrator(get_kb())
    return _orch
