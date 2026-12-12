# VIGIL

### Cybercrime Investigation & Intelligence Platform

**Know What Matters. Preserve What May Disappear.**

VIGIL is an early-stage investigation-support prototype focused on organizing digital evidence and supporting evidence-preservation workflows. It brings case records, evidence records, evidence relationships, preservation status, priority explanations and integrity checks into one interface.

> **Project status:** Prototype in development. VIGIL is not a production-ready law-enforcement system and has not been validated for operational investigations. Use synthetic/demo data only.

## Overview

Digital investigations can involve many evidence items, relationships and preservation tasks. VIGIL is being developed to help users keep these records organized and make preservation-related information easier to review.

VIGIL is designed as a support tool. It does not determine guilt, independently identify suspects, replace investigators or replace legal procedures. Priority assessments are rule-based in the current prototype and should be reviewed by a human.

## Current prototype capabilities

- **Case management:** create and view case records.
- **Evidence registry:** create and view evidence records with type, description, source and preservation status.
- **Priority assessment:** assign a rule-based priority and show the reason recorded by the current priority engine.
- **Evidence relationships:** record and view relationships between evidence items.
- **Case-evidence association:** link evidence records to cases.
- **Preservation status workflow:** update evidence status using defined transition rules.
- **Integrity verification:** calculate and compare SHA-256 hashes for permitted local test files.
- **Integrity history:** record verification results in the prototype's local history store.
- **Case notes and activity:** add/view case notes and review available case activity.
- **Audit history:** retrieve evidence audit history where audit records are available.
- **Report export:** the frontend includes PDF report generation for demonstration purposes.

Some capabilities are still under active development. The integrity check currently operates on files in the configured local `data/` directory; it is not a complete evidence-ingestion or secure evidence-storage system.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| UI / visualization | Tailwind CSS, XYFlow, Lucide React |
| HTTP client | Axios |
| PDF export | jsPDF |
| Backend | Python, FastAPI |
| Database | SQLite |
| Integrity check | SHA-256 |
| Tests | pytest |

## Project structure

```text
VIGIL/
├── backend/
│   ├── api/             # FastAPI routes
│   ├── core/            # Configuration and database operations
│   ├── schemas/         # Request/data schemas
│   └── services/        # Priority, integrity, dependency and status logic
├── data/                # Local demonstration/test data
├── docs/                # Project documentation
├── frontend/
│   └── src/             # React application and UI components
├── tests/               # Backend unit tests
├── .gitignore
└── VIGIL_Project_Notebook.md
```

## Run locally

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mastermind-arch/VIGIL.git
cd VIGIL
```

### 2. Start the backend

From the repository root:

```bash
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install the backend packages used by the current application:

```bash
python -m pip install fastapi uvicorn pydantic pydantic-settings pytest
```

Start the API from the repository root:

```bash
python -m uvicorn backend.main:app --reload
```

Backend base URL: `http://127.0.0.1:8000`

Interactive API documentation: `http://127.0.0.1:8000/docs`

Health check: `http://127.0.0.1:8000/api/v1/health`

### 3. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`.

The current frontend API client is configured to communicate with `http://127.0.0.1:8000/api/v1`.

### 4. Run backend tests

From the repository root, with the virtual environment activated:

```bash
python -m pytest -q
```

## API overview

The current API is versioned under `/api/v1`. Main route groups include:

| Area | Routes |
|---|---|
| Health | `GET /health` |
| Evidence | `GET /evidence`, `POST /evidence` |
| Evidence status and audit | `PATCH /evidence/{evidence_id}/status`, `GET /evidence/{evidence_id}/audit` |
| Evidence relationships | `GET /evidence-links`, `POST /evidence-links` |
| Integrity | `POST /integrity/verify`, `GET /integrity/history` |
| Cases | `GET /cases`, `POST /cases` |
| Case evidence | `GET /cases/{case_id}/evidence`, `POST /cases/{case_id}/evidence` |
| Case notes | `GET /cases/{case_id}/notes`, `POST /cases/{case_id}/notes` |
| Case activity | `GET /cases/{case_id}/activity` |

For request and response details, run the backend and open `/docs`.

## Responsible use and limitations

- Use synthetic or otherwise explicitly authorized data for demonstrations and testing.
- Do not upload confidential case files, personal information, credentials or real investigative evidence to this public repository.
- The current prototype does not provide a complete authentication, role-based access control, secure evidence-upload, encrypted storage or production chain-of-custody solution.
- SHA-256 verification is a technical integrity check; by itself it does not establish lawful acquisition, authenticity or admissibility of evidence.
- Rule-based priority output is advisory and must be reviewed by an authorized human.
- Do not use this prototype as the sole basis for investigative, legal or operational decisions.

 ## Dashboard Preview

![VIGIL Dashboard](docs/screenshots/vigil-dashboard.png)

## Roadmap

Planned areas of further development include stronger input validation and API testing, authentication and role-based permissions, secure evidence ingestion and storage, more robust database-backed auditability, expanded workflow validation, security testing and deployment hardening. These items should not be interpreted as already implemented features.

## Contributing

This repository is currently an individual development project. Suggestions and issue reports are welcome. Please do not submit real personal, confidential or investigative data.

## License

No open-source license has been added yet. Unless a license is added to this repository, all rights remain with the copyright holder and reuse is not automatically permitted.
