from fastapi import APIRouter

router = APIRouter()

@router.get("/health")
def health():
    return {"ok": True}

@router.get("/")
def home():
    return {"message": "Server Running!"}
