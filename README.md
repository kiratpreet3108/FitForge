# FitForge: AI-Powered Student Sports Talent & Fitness Guidance Portal

[![Live Demo](https://img.shields.io/badge/Live%20Website-fit--forge--ruddy.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://fit-forge-ruddy.vercel.app/)
[![Course](https://img.shields.io/badge/Course-UCS503P%20Software%20Engineering-orange.svg)]()
[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite%208-blue.svg)](code/frontend)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-green.svg)](code/backend)
[![ML](https://img.shields.io/badge/ML-Python%20%7C%20Scikit--Learn-yellow.svg)](code/ml)
[![Database](https://img.shields.io/badge/Database-SQLite%203%20Relational-lightgrey.svg)](code/backend/db)
[![Docker](https://img.shields.io/badge/Docker-Multi--Stage%20Compose-2496ED.svg)](docker-compose.yml)
[![Standard](https://img.shields.io/badge/Standard-Khelo%20India%20Battery-red.svg)](docs/project-overview.md)

> **🚀 Live Web Application:** [https://fit-forge-ruddy.vercel.app/](https://fit-forge-ruddy.vercel.app/)  
> **From raw physical fitness data to coach-approved athletic guidance.**  
> An enterprise-grade, human-in-the-loop athletic talent identification and remedial conditioning platform designed for schools and youth sports academies.

---

## 📌 Executive Summary

Schools test student fitness regularly, yet the data frequently remains locked in static spreadsheets. Longitudinal progress is rarely tracked, physical deficits go unaddressed, and students with latent sporting potential are overlooked.

**FitForge** bridges this gap by evaluating students against the **National Khelo India Physical Fitness Battery** (sprint acceleration, shuttle agility, pushups, situps, plank endurance, broad jump explosive power, and flexibility). It combines:
1. **Calibrated Machine Learning Classification:** Random Forest and Decision Tree classifiers trained on 1,050+ multi-sport athletic profiles.
2. **Transparent Feature Attribution:** Physiological explainability decomposing suitability scores into component contributions without "black-box" opacity.
3. **Deficit-Gated Remedial Conditioning:** Low performers or students with critical deficits are deferred from premature sports specialization and automatically routed to structured Tier-1 remedial conditioning protocols (180–200 min/week).
4. **Longitudinal Progress Tracking:** Automatic assessment-to-assessment delta tracking with metric comparison cards (`▲ Improved`, `▼ Regressed`, `▬ No change`).
5. **Strict Coach-in-the-Loop Governance:** AI recommendations are held back until a certified coach reviews, adjusts, or approves them.

---

## 👥 Academic Team & Course Details

- **Institution:** Thapar Institute of Engineering & Technology, Patiala
- **Course:** Software Engineering Laboratory (`UCS503P`)
- **Group:** 3C31

| Student Name | University Roll No. | Role & Contribution |
|---|---|---|
| **Kiratpreet Kaur** | `1024030402` | Full-Stack Architecture, ML Pipeline, Docker & UI Engineering |
| **Prisha Goyal** | `1024030404` | Database Modeling, Testing, Reports & Academic Documentation |

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Presentation Layer (Client Browser)"]
        UI["React 19 + Vite 8 SPA\nFull-Width Fluid Dashboard (1720px)"]
        Portals["4 Dedicated Role Portals\n(Coach, Student Roll No, Parent, Admin)"]
        PDF["jsPDF Client-Side Engine\n(Official Khelo India Dossier)"]
    end

    subgraph ReverseProxy["Nginx Web Server"]
        Nginx["Nginx Alpine Container (:80 / :5173)\nGzip Compression & Reverse Proxy"]
    end

    subgraph Application["Application Layer (Node.js & Express)"]
        API["Express 5 REST API (:5000)\nJWT Auth & RBAC Middleware"]
        Repo["Data Repository Layer\n(CRUD, Auditing & Relational Queries)"]
    end

    subgraph Intelligence["Machine Learning Engine (Python Subprocess)"]
        PyBridge["predict.py Subprocess Bridge"]
        RF_Model["Random Forest Classifier\n(sports_recommendation_model.pkl)"]
        Attribution["Physiological Feature Attribution &\nDeficit Gating Engine"]
    end

    subgraph Storage["Persistence Layer (SQLite Database)"]
        DB[("SQLite 3 (fitforge.db)\n5 Relational Tables:\nusers, students, assessments,\nrecommendations, audit_logs")]
    end

    UI --> Nginx
    Portals --> Nginx
    Nginx -->|/api/* proxy| API
    API --> Repo
    Repo --> DB
    API -->|stdin/stdout JSON| PyBridge
    PyBridge --> RF_Model
    PyBridge --> Attribution
    UI --> PDF
```

---

## 🚀 Quick Start with Docker (Recommended)

Run the entire platform (Frontend, Nginx, Express API, Python ML pipeline, and persistent SQLite database) with a single command:

```bash
docker-compose up --build
```

- **Frontend Application:** [http://localhost:5173](http://localhost:5173) or [http://localhost](http://localhost)
- **Backend API & Health:** [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **Data Volume:** Persistent student assessment history stored in Docker volume `fitforge-sqlite-storage`.

### 🔑 Instant Demo Credentials

| Role | Identifier | Password | Access / Scope |
|---|---|---|---|
| 🏃 **Coach** | `coach@fitforge.edu` | `password123` | Full cohort access, assessment entry, ML approval/override |
| 🎓 **Student** | `STU-001` (or `STU-002`) | `password123` | Read-only private dossier for Arjun Singh (`STU-001`) |
| 👨‍👩‍👧 **Parent** | `STU-001` (or `STU-002`) | `password123` | Parent progress view locked strictly to their child |
| ⚙️ **Admin** | `admin@fitforge.edu` | `password123` | School-wide cohort metrics, audit logs, student management |

*(1-click quick demo buttons are also provided on the sign-in page for instant evaluation).*

---

## 💻 Local Development (Without Docker)

### Prerequisites
- Node.js `v20+` & npm
- Python `v3.10+` with `pip`

### 1. Backend & ML Setup
```bash
cd code/backend
npm install
npm run migrate    # Creates all 5 SQLite relational tables
npm run seed       # Seeds initial Khelo India student cohort
npm start          # Starts server on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd code/frontend
npm install
npm run dev        # Starts Vite dev server on http://localhost:5173
```

---

## 📜 Complete Git Commit History & Feature Evolution

Below is the verified record of all developmental commits, tracking the engineering progression of FitForge from initial prototype to final production containerization:

| Commit Hash | Commit Message & Type | Date | Detailed Engineering & Feature Breakdown |
|---|---|---|---|
| [`0cbcccd`](https://github.com/tiet-ucs503/fitforge/commit/0cbcccd) | `feat(docker): add production Dockerfile for backend, frontend Nginx and docker-compose` | Nov 29, 2026 | Added complete multi-stage containerization. Configured Alpine Nginx reverse proxy with Gzip compression for React SPA, Debian-slim backend with Python ML virtual environment, healthcheck endpoints, persistent SQLite Docker volume, and updated README quickstart. |
| [`191ac84`](https://github.com/tiet-ucs503/fitforge/commit/191ac84) | `refactor(ui): redesign ProgressComparison cards and remove 'White-Box' terminology` | Nov 17, 2026 | Rebuilt `ProgressComparison.jsx` into a 4-card metric comparison grid with visual delta pills (`▲ Improved`, `▼ Regressed`, `▬ No change`). Scrubbed developer-centric "White-Box" terminology across UI and PDF generation, replacing with athletic domain terms ("Explainable ML Engine", "Interactive What-If Simulator"). |
| [`5d519f4`](https://github.com/tiet-ucs503/fitforge/commit/5d519f4) | `fix(ml,engine): fix zero-capability attribution and adapt remedial training volume` | Nov 17, 2026 | Fixed ML feature attribution clamping in `predict.py` (0-score performances now strictly receive `+0% Deficit Zone`). Implemented multi-battery critical deficit gate ($\ge 5$ failed tests defers sport specialization with status *"Specialization Deferred (Remedial Conditioning Required)"*). Upgraded remedial plan from 75 min/week to Tier-1 Foundational Protocol (180–200 min/week, 4–5 sessions/week) with regressed exercises. |
| [`b05eb2e`](https://github.com/tiet-ucs503/fitforge/commit/b05eb2e) | `feat(ui): full-width responsive dashboard layout and complete redesign of RecommendationPage` | Nov 10, 2026 | Eliminated restrictive 20% margin borders (`1040px`/`1360px`) in favor of an expansive 1720px full-width athletic cockpit. Redesigned `RecommendationPage.jsx` into a balanced two-column dashboard with high-contrast metric hierarchy and interactive "What-If" simulator controls. |
| [`b2c2b44`](https://github.com/tiet-ucs503/fitforge/commit/b2c2b44) | `refactor(ui): complete visual overhaul of WhiteBoxExplanation, TrainingPlan, and Improvement Focus` | Nov 10, 2026 | Overhauled unstyled plain-text fallback views into modern, color-coded cards (`.wb-metric-card`, `.improvement-pill-card`) with dynamic green/amber/red performance progress bars. |
| [`1e85144`](https://github.com/tiet-ucs503/fitforge/commit/1e85144) | `fix(auth): fix api.js sending undefined fields in JSON body for roll-no login` | Nov 10, 2026 | Resolved HTTP 400 validation error in `api.js` by dynamically conditioning login payload between `rollNo` and `email` fields based on regex matching (`^STU-\d+$`). |
| [`7b26f4d`](https://github.com/tiet-ucs503/fitforge/commit/7b26f4d) | `feat(auth): add roll-number login for students and parents` | Nov 10, 2026 | Implemented student and parent roll number authentication (`STU-001`, `STU-002`) with strict privacy safeguards (`isStrictStudent`, `isStrictParent`). Created SQLite relational schema (5 tables, migrations, seeders), Batch CSV cohort upload, official Khelo India PDF export, and trained Random Forest sport model (`sports_recommendation_model.pkl`). |
| [`c725f84`](https://github.com/tiet-ucs503/fitforge/commit/c725f84) | `feat: implement FitForge phases 1 through 5` | Oct 27, 2026 | Implemented core end-to-end foundation: data leakage elimination (fixing 98% artificial accuracy down to authentic 84% on held-out test split), initial Express REST API endpoints, base React views, and ML prediction subprocess bridge. |
| [`c45aac1`](https://github.com/tiet-ucs503/fitforge/commit/c45aac1) | `chore: initial commit` | Oct 2026 | Initial repository setup, project proposal structure, MkDocs documentation site configuration, LaTeX report templates, and initial dependencies. |

---

## 🎯 Key Technical Capabilities

### 1. National Khelo India Physical Battery Evaluation
Scores raw physical measurements against national youth standards across five core physiological domains:
- **Speed & Acceleration:** 50-metre sprint timing ($s$)
- **Agility & Coordination:** $4 \times 10\text{m}$ shuttle run ($s$)
- **Upper-Body & Core Strength:** Push-ups, sit-ups, and static plank endurance ($s$)
- **Explosive Power:** Standing broad jump distance ($\text{cm}$)
- **Flexibility & Mobility:** Sit-and-reach test ($\text{cm}$)

### 2. Machine Learning Pipeline & Zero-Deficit Clamping
- **Algorithm:** Calibrated Random Forest Classifier (`sports_recommendation_model.pkl`).
- **Explainability:** Decomposes sport suitability into additive feature contributions weighted by physiological sport demands.
- **Deficit Safeguard:** Avoids misleading suitability inflation; any zero-performing metric is assigned `+0% (Deficit Zone)`. If $\ge 5$ battery tests fail, specialization is deferred to remedial conditioning.

### 3. Tier-1 Foundational Remedial Conditioning Protocol
Students flagged for foundational development receive an automated 4-week protocol:
- **Volume:** 4–5 sessions per week, 35–40 minutes per session (180–200 min/week structured total).
- **Regressed Biomechanics:** Incline wall push-ups, knee planks, and walk-to-jog intervals ensuring safe, injury-free progression.

### 4. Role-Based Privacy & Dossier Locking
- **Students & Parents:** Access their specific dossier via Roll Number (`STU-001`). Strict authorization checks block access to peer records.
- **Coaches & Admins:** Access full cohort management, bulk CSV uploads, and override authority over AI recommendations.

### 5. Interactive "What-If" Performance Simulator
Allows coaches and students to interactively simulate training outcomes (e.g., improving sprint from $8.5\text{s}$ to $7.2\text{s}$) with live re-calculation of sport suitability and talent match percentages.

---

## 📋 Course Syllabus Traceability (UCS503P)

| Software Engineering Unit | Applied Artifact in FitForge |
|---|---|
| **Requirements Engineering** | Functional (FR-01 to FR-14) & Non-Functional requirements with MoSCoW prioritization ([docs/requirements.md](docs/requirements.md)) |
| **Data Modeling (E-R Diagram)** | 5-table relational schema with foreign key constraints, indexing, and SQLite DDL ([docs/database-design.md](docs/database-design.md)) |
| **System Architecture** | Layered MVC-style design, decoupled ML subprocess bridge, and Nginx reverse proxy ([docs/architecture.md](docs/architecture.md)) |
| **Agile Methodology** | 8-sprint backlog roadmap executed across the academic term ([docs/methodology-testing.md](docs/methodology-testing.md)) |
| **Verification & Validation (V&V)** | Confusion matrix evaluation, holdout test split validation, calibration curve analysis, and API healthchecks |
| **DevOps & Deployment** | Multi-stage Docker containerization with compose orchestration, health checks, and CI/CD docs automation |

---

## 📁 Repository Directory Layout

```text
FitForge/
├── .github/workflows/          # GitHub Actions CI/CD for MkDocs deployment
├── assets/                     # Architectural diagrams, icons, and mockups
├── code/
│   ├── backend/                # Node.js & Express REST API
│   │   ├── data/               # SQLite database (fitforge.db)
│   │   ├── db/                 # Migrations, seeders, repository layer, and SQL schemas
│   │   ├── middleware/         # JWT authentication & RBAC guards
│   │   ├── Dockerfile          # Backend + Python ML Dockerfile
│   │   └── server.js           # Express API server entry point
│   ├── frontend/               # React 19 + Vite 8 SPA
│   │   ├── src/
│   │   │   ├── components/     # Cards, What-If simulator, delta comparisons
│   │   │   ├── pages/          # Coach, Student, Parent, Admin dashboards
│   │   │   └── utils/          # Khelo India formulas & jsPDF export
│   │   ├── nginx.conf          # Nginx production server configuration
│   │   └── Dockerfile          # Multi-stage frontend Dockerfile
│   └── ml/                     # Python Machine Learning Subsystem
│       ├── models/             # Serialized models (.pkl) & metadata
│       ├── reports/            # Confusion matrices, classification reports
│       └── src/                # Training scripts, prediction bridge (predict.py)
├── docs/                       # MkDocs Markdown documentation site
├── project-report-final/       # Final academic report (LaTeX source & compiled PDF)
├── docker-compose.yml          # Multi-container orchestration
└── README.md                   # Project documentation & GitHub overview
```

---

## 📄 License & Attribution

This project is submitted in partial fulfillment of the requirements for **UCS503P (Software Engineering Laboratory)** at Thapar Institute of Engineering & Technology. Released under the [MIT License](LICENSE).
