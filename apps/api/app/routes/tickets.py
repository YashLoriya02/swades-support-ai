import json
from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select
from sse_starlette.sse import EventSourceResponse
from app.core.db import SessionLocal
from app.core.models import Ticket, Message, AgentTrace
from app.state import get_orchestrator

router = APIRouter()

class CreateTicketBody(BaseModel):
    title: str

class UpdateTicketBody(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    category: Optional[str] = None

@router.post("")
async def create_ticket(body: CreateTicketBody):
    async with SessionLocal() as db:
        t = Ticket(title=body.title)
        db.add(t)
        await db.commit()
        await db.refresh(t)
        return {"id": t.id, "title": t.title, "status": t.status}

@router.get("")
async def list_tickets():
    async with SessionLocal() as db:
        rows = (await db.execute(select(Ticket).order_by(Ticket.created_at.desc()))).scalars().all()
        return [
            {
                "id": r.id,
                "title": r.title,
                "status": r.status,
                "priority": r.priority,
                "category": r.category,
            }
            for r in rows
        ]

@router.get("/{ticket_id}")
async def get_ticket(ticket_id: int):
    async with SessionLocal() as db:
        t = (await db.execute(select(Ticket).where(Ticket.id == ticket_id))).scalar_one_or_none()
        if not t:
            raise HTTPException(404, "Ticket not found")

        msgs = (
            await db.execute(
                select(Message)
                .where(Message.ticket_id == ticket_id)
                .order_by(Message.created_at.asc())
            )
        ).scalars().all()

        traces = (
            await db.execute(
                select(AgentTrace)
                .where(AgentTrace.ticket_id == ticket_id)
                .order_by(AgentTrace.created_at.asc())
            )
        ).scalars().all()

        return {
            "ticket": {
                "id": t.id,
                "title": t.title,
                "status": t.status,
                "priority": t.priority,
                "category": t.category,
            },
            "messages": [
                {
                    "id": m.id,
                    "role": m.role,
                    "content": m.content,
                    "created_at": m.created_at.isoformat(),
                }
                for m in msgs
            ],
            "traces": [
                {
                    "id": tr.id,
                    "agent": tr.agent,
                    "step": tr.step,
                    "detail": tr.detail,
                    "created_at": tr.created_at.isoformat(),
                }
                for tr in traces
            ],
        }

@router.get("/{ticket_id}/stream")
async def stream(ticket_id: int, q: str = Query(..., min_length=1)):
    """
    SSE endpoint.
    - Persists user message
    - Loads recent history for context
    - Runs orchestrator (Gemini router + writer)
    - Persists trace + assistant message
    """
    orch = get_orchestrator()

    async def gen():
        async with SessionLocal() as db:
            t = (await db.execute(select(Ticket).where(Ticket.id == ticket_id))).scalar_one_or_none()
            if not t:
                yield {"event": "final", "data": json.dumps({"type": "final", "answer": "Ticket not found."})}
                return

            db.add(Message(ticket_id=ticket_id, role="user", content=q))
            await db.commit()

            msgs = (
                await db.execute(
                    select(Message)
                    .where(Message.ticket_id == ticket_id)
                    .order_by(Message.created_at.asc())
                )
            ).scalars().all()

            history = [{"role": m.role, "content": m.content} for m in msgs[-30:]]

            async for ev in orch.run(q, history=history):
                if ev.get("type") == "trace":
                    db.add(
                        AgentTrace(
                            ticket_id=ticket_id,
                            agent=ev.get("agent", "Unknown"),
                            step=ev.get("step", ""),
                            detail=ev.get("detail", ""),
                        )
                    )
                    await db.commit()
                    yield {"event": "trace", "data": json.dumps(ev)}

                if ev.get("type") == "final":
                    route = ev.get("route") or {}
                    if route:
                        t.category = route.get("category", t.category)
                        t.priority = route.get("priority", t.priority)

                    db.add(Message(ticket_id=ticket_id, role="assistant", content=ev.get("answer", "")))
                    await db.commit()

                    yield {"event": "final", "data": json.dumps(ev)}
                    return

    return EventSourceResponse(gen())

@router.patch("/{ticket_id}")
async def update_ticket(ticket_id: int, body: UpdateTicketBody):
    async with SessionLocal() as db:
        t = (await db.execute(select(Ticket).where(Ticket.id == ticket_id))).scalar_one_or_none()
        if not t:
            raise HTTPException(404, "Ticket not found")

        allowed_status = {"open", "closed"}
        allowed_priority = {"low", "normal", "high", "urgent"}
        allowed_category = {"billing", "account", "technical", "security", "general"}

        if body.status is not None:
            if body.status not in allowed_status:
                raise HTTPException(400, f"Invalid status. Use {sorted(allowed_status)}")
            t.status = body.status

        if body.priority is not None:
            if body.priority not in allowed_priority:
                raise HTTPException(400, f"Invalid priority. Use {sorted(allowed_priority)}")
            t.priority = body.priority

        if body.category is not None:
            if body.category not in allowed_category:
                raise HTTPException(400, f"Invalid category. Use {sorted(allowed_category)}")
            t.category = body.category

        await db.commit()
        await db.refresh(t)

        return {
            "id": t.id,
            "title": t.title,
            "status": t.status,
            "priority": t.priority,
            "category": t.category,
        }
