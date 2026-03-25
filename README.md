# FinSync AI Loan Negotiation Agent

An end-to-end, AI-assisted loan negotiation platform with a modern React frontend and a FastAPI backend, designed to support customer onboarding, risk-aware loan conversations, underwriting flow, and sanction/finalization support.

---

## Table of Contents

- [Overview](#overview)
- [Goals](#goals)
- [System Architecture](#system-architecture)
- [Detailed User Flow](#detailed-user-flow)
- [Wireframe](#wireframe)
- [Cost Benefit Analysis](#cost-benefit-analysis)
- [Impact](#impact)
- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Project](#running-the-project)
- [API Surface (High-Level)](#api-surface-high-level)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)

---

## Overview

FinSync AI enables users to explore loan eligibility and negotiate offers through an agentic workflow. The system combines:

- **Customer onboarding + profile setup**
- **AI-guided conversational negotiation**
- **Risk/compliance/underwriting-aware decisioning**
- **Session-based chat with salary slip upload support**
- **Loan confirmation and email/PDF finalization hooks**

The codebase is split into:

- `frontend/` → React + TypeScript + Vite + Tailwind UI
- `backend/` → FastAPI + SQLModel + AI orchestration + service layer
- `assets/images/` → product architecture and product-thinking visuals

---

## Goals

![Goals](assets/images/goals.png)

The platform goals are centered on:

- reducing decision latency,
- improving offer transparency,
- increasing conversion confidence,
- and keeping compliance visible in the conversation loop.

---

## System Architecture

![System Architecture](assets/images/architecture_diagram.png)

This architecture shows how frontend experience, backend APIs, session/state services, and AI decision layers connect in a production-style flow.

---

## Detailed User Flow

![Detailed User Flow](assets/images/user_flow.png)

This flow illustrates the end-user journey from authentication and profile setup to AI chat, underwriting actions, document upload, and finalization outcomes.

---

## Wireframe

![Wireframe](assets/images/wireframe.svg)

The wireframe captures the intended product interaction patterns and key UI surfaces.

---

## Cost Benefit Analysis

![Cost Benefit Analysis](assets/images/cost_benefit.png)

This analysis summarizes expected operational and business tradeoffs for adopting an AI-driven negotiation workflow.

---

## Impact

### Impact of emotion aware AI on Loan Conversion

![Impact 1](assets/images/impact1.png)

### Digital Loan Conversion Rate Comparison

![Impact 2](assets/images/impact2.png)

### Projected ROI Distribution

![Impact 3](assets/images/impact3.png)

### Pie Chart for Loan Conversion Impact

![Impact 4](assets/images/impact%204.png)

---

## Core Features

### Frontend

- Responsive, animated product UI (`Landing`, `Dashboard`, `Chat`, `UserSetup`)
- Authentication context and guarded flows
- Session-based AI chat experience
- Agent activity indicators and dynamic response rendering
- Salary slip upload interaction for underwriting follow-up

### Backend

- FastAPI modular routers (`/api/auth`, `/api/chat`, `/api/sessions`, `/api/ai`, `/api/email`, etc.)
- SQLModel-backed domain entities and service-layer orchestration
- AI chat integration through OpenRouter endpoint and Google model-assisted logic
- Session lifecycle and agent run logging
- PDF generation / email dispatch integration points

### Agentic Components

- Core agent modules (`sales`, `risk`, `compliance`, `verification`, `underwriting`, `emotion`)
- Graph/runtime-oriented modules for orchestrated loan decision traces

---

## Tech Stack

### Frontend

- React 18 + TypeScript
- Vite
- Tailwind CSS + shadcn-style UI components
- Framer Motion
- React Query

### Backend

- Python + FastAPI
- SQLModel / SQLAlchemy
- Pydantic Settings
- Uvicorn
- LangGraph / LangChain (present for orchestration path)
- OpenRouter + Google GenAI SDK integrations

---

## Repository Structure

```text
finsync_ai_loan_negotiation_agent/
├── assets/
│   └── images/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── app/
│   │   ├── api/
│   │   ├── agents_core/
│   │   ├── agents_langraph/
│   │   ├── core/
│   │   ├── graph/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   └── tests/
├── frontend/
│   ├── src/
│   ├── server/
│   └── package.json
└── .env
```

---

## Getting Started

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+
- **npm** (or compatible package manager)

### 1) Clone repository

```bash
git clone <your-repo-url>
cd finsync_ai_loan_negotiation_agent
```

### 2) Configure environment

A root `.env` template has been added. Update values before running integrations.

---

## Environment Configuration

Set these in `.env`:

| Variable | Purpose |
|---|---|
| `APP_NAME` | FastAPI app naming |
| `ENV` | Runtime environment label |
| `DATABASE_URL` | SQLModel database URL |
| `SECRET_KEY` | JWT signing secret |
| `ALGORITHM` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Auth token expiry |
| `OPENROUTER_API_KEY` | OpenRouter AI endpoint authentication |
| `GOOGLE_API_KEY` | Google GenAI authentication |
| `GOOGLE_MODEL` | Default Google model selection |
| `RESEND_API_KEY` | Email provider key |
| `SENDER_EMAIL` | Email sender identity |
| `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS` | SMTP fallback for mailer path |

> For local experimentation, SQLite works with the default `DATABASE_URL` already included.

---

## Running the Project

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend health check:

- `GET http://localhost:8000/api/health`
- Swagger docs: `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Default Vite URL:

- `http://localhost:5173`

---

## API Surface (High-Level)

> This is a quick map; refer to backend route modules for exact request/response contracts.

- `GET /api/health` → service health
- `POST /api/auth/signup` and `POST /api/auth/login` → authentication
- `POST /api/sessions/start` → initialize negotiation session
- `POST /api/chat/{session_id}/message` → core chat pipeline
- `POST /api/chat/{session_id}/upload-salary` → salary slip upload + underwriting resume
- `POST /api/ai/chat` → AI assistant completion path
- `POST /api/email/send-loan-confirmation` → confirmation email trigger

---

## Testing

### Backend tests

```bash
cd backend
pytest
```

### Frontend tests

```bash
cd frontend
npm test
```

---

## Troubleshooting

- If AI replies indicate configuration issues, verify `OPENROUTER_API_KEY` and/or `GOOGLE_API_KEY`.
- If email sending fails, confirm `RESEND_API_KEY` + `SENDER_EMAIL` and provider restrictions.
- If uploads fail, ensure runtime can write to `backend/uploads/`.
- If frontend cannot reach backend in dev, check API host/proxy alignment and backend port availability.

---

## Roadmap

- stricter route-level auth and role guards
- richer model fallback/observability for AI response quality
- stronger e2e test coverage (chat + upload + finalization)
- production deployment templates and CI workflows

---

## License

Add your preferred license (`MIT`, `Apache-2.0`, etc.) in a root `LICENSE` file.

---

Built for intelligent, transparent, and user-friendly loan negotiations.
