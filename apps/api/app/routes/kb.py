from fastapi import APIRouter
from app.state import get_kb

router = APIRouter()

@router.post("/reindex")
def reindex():
    kb = get_kb()
    res = kb.rebuild()
    return {"ok": True, **res}
