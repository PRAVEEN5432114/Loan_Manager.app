# Amortization Pro — Full Stack Dashboard

Next.js + FastAPI + PostgreSQL loan amortization platform.

## Stack
| Layer    | Tech                        |
|----------|-----------------------------|
| Frontend | Next.js 14, Tailwind, Recharts |
| Backend  | FastAPI, asyncpg            |
| Database | PostgreSQL 16               |
| Deploy   | Docker Compose              |

## Quick Start (Docker)
```bash
docker-compose up --build
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Manual Setup

### Backend
```bash
cd backend
pip install -r requirements.txt
# Set DATABASE_URL env var
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Project Structure
```
LoanDashboard/
├── backend/
│   ├── engine.py           ← Untouched calculation engine
│   ├── main.py             ← FastAPI app + CORS
│   ├── models/
│   │   └── schemas.py      ← Pydantic models
│   ├── routes/
│   │   └── loans.py        ← All API endpoints
│   ├── services/
│   │   ├── db.py           ← asyncpg + PostgreSQL
│   │   └── loan_service.py ← Business logic layer
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── data-entry/page.tsx
│       │   ├── loan-inspector/page.tsx
│       │   └── dashboard/page.tsx
│       ├── components/
│       │   ├── ui/         ← KPICard, Table, Button, Input, Card
│       │   ├── charts/     ← BalanceChart, TrendChart, CashflowChart, PrincipalInterestChart
│       │   └── layout/     ← Sidebar, TopBar
│       └── services/
│           └── api.ts      ← Typed axios client
└── docker-compose.yml
```

## API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/loans/preview | Preview schedule (no save) |
| POST | /api/loans/ | Create + save loan |
| GET | /api/loans/ | List all loans |
| GET | /api/loans/stats | Portfolio KPIs |
| GET | /api/loans/{id} | Get loan detail |
| GET | /api/loans/{id}/schedule | Full amortization schedule |
| DELETE | /api/loans/{id} | Delete loan |
| DELETE | /api/loans/ | Reset database |
| POST | /api/loans/upload/excel | Batch import |
| GET | /api/loans/export/excel | Export portfolio |
