from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
from app.routes.tickets import router as tickets_router
from app.routes.kb import router as kb_router
from app.routes.health import router as health_router
from app.core.init_db import init_db

load_dotenv()

app = FastAPI(title="Multi-Agent Support API", version="0.0.1")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def on_startup():
    apiKey = os.getenv("GEMINI_API_KEY")
    print(apiKey)
    await init_db()

app.include_router(health_router)
app.include_router(kb_router, prefix="/kb", tags=["kb"])
app.include_router(tickets_router, prefix="/tickets", tags=["tickets"])
