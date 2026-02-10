import asyncio
import uvicorn
from app.core.init_db import init_db

if __name__ == "__main__":
    asyncio.run(init_db())
    uvicorn.run("app.main:app", host="0.0.0.0", port=5000, reload=True)
