# Swades Support AI

A multi-agent AI support system that triages tickets, retrieves knowledge, and generates grounded responses — with full transparency into agent decisions.

---

## Overview

Swades Support AI is an intelligent support platform where users can raise tickets and interact with an AI-driven support workflow.
Behind the scenes, multiple specialized agents collaborate to classify issues, retrieve relevant knowledge, apply safety checks, and produce clear, actionable responses.

The system emphasizes:

* **Structured multi-agent orchestration**
* **Knowledge-grounded answers (RAG)**
* **Operational transparency via agent trace**
* **Clean, modern UI with real-time feedback**

---

## Core Capabilities

* Ticket creation and real-time chat interface
* Multi-agent routing and decision making
* Knowledge Base (Markdown) retrieval
* Safety and priority checks
* Agent execution trace (auditable)
* Admin dashboard for ticket management
* Priority & status updates
* Typewriter-style response rendering
* Modern UI with GSAP animations

---

## Architecture

### High-level flow

```
User Message
   ↓
Supervisor Agent
   ↓
Safety Check Agent
   ↓
Triage Agent (category + priority)
   ↓
Knowledge Retrieval Agent (Markdown KB)
   ↓
Response Agent (Gemini)
   ↓
Final Answer + Agent Trace
```

Each agent has a **single responsibility**, making the system easy to extend and reason about.

---

## Agents Implemented

* **Supervisor Agent**

  * Orchestrates the entire workflow
  * Delegates tasks to downstream agents

* **Safety Agent**

  * Performs basic content safety checks
  * Prevents unsafe or invalid responses

* **Triage Agent**

  * Classifies ticket category
  * Assigns priority (low / normal / high / urgent)

* **Knowledge Retrieval Agent**

  * Searches local Markdown knowledge base
  * Returns relevant snippets with context

* **Response Agent**

  * Uses **Gemini AI**
  * Generates grounded, structured responses

---

## Knowledge Base (RAG)

* Stored as Markdown files in `/kb`
* Loaded and indexed at runtime
* Retrieved snippets are injected into the response prompt
* Easy to extend by adding new `.md` files

---

## Frontend

**Tech stack**

* Next.js
* TypeScript
* Tailwind CSS
* GSAP (basic animations)
* SSE client for agent trace

**Key UI features**

* Modern glassmorphism theme
* Smooth entrance animations
* Scroll-to-bottom chat behavior
* Priority selector & ticket controls
* Admin dashboard for oversight

---

## Backend

**Tech stack**

* FastAPI
* Python
* SQLite (async SQLAlchemy)
* Gemini AI (Google)
* Server-Sent Events (SSE)

**Key responsibilities**

* Ticket CRU (D -> can be implemented, but instead of that I've added "Close Ticket" option.)
* Message persistence
* Agent orchestration
* Knowledge retrieval
* SSE streaming for agent trace

---

## Bonus Features Implemented

* Multi-agent routing
* Knowledge-grounded responses
* Agent reasoning / trace visibility
* Priority & category management
* Frontend streaming (typewriter effect)
* Admin dashboard
* Clean modular codebase

---

## Getting Started

### 1. Clone repository

```bash
git clone https://github.com/YashLoriya02/swades-support-ai
cd swades-support-ai
```

---

### 2. Backend setup

```bash
cd apps/api
pip install -r requirements.txt
```

Create `.env`:

```env
GEMINI_API_KEY=api_key
GEMINI_MODEL=any_gemini_model
```

Run backend:

```bash
python main.py
```

---

### 3. Frontend setup

```bash
cd apps/frontend
npm install
npm run dev
```

Frontend runs at:

```
http://localhost:3000
```

Backend runs at:

```
http://localhost:5000
```

---

## Design Decisions & Tradeoffs

* **SQLite** chosen for simplicity and portability
* **Gemini AI** for fast, reliable reasoning
* **Frontend streaming** used for smooth UX without backend token streaming
* Agents designed for clarity over over-engineering

The system can easily scale to:

* Vector databases
* External ticketing systems
* Async task queues
* Enterprise auth & RBAC

---

## Demo & Walkthrough

* Loom demo: *https://www.loom.com/share/e0d2f40f3eea48d9b33ce25aa077a249*
* Live demo: *https://swades-support-ai.vercel.app*

---

## Time Investment

**~12 hours**
Focused on architecture clarity, UX polish, and production-readiness.

---

### Final note

This system is intentionally built to resemble a **real internal support platform**, not a prototype.
The architecture is extensible, auditable, and ready for real-world adaptation.
