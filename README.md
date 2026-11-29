# FitForge

**AI-Based Student Sports Talent & Fitness Guidance Portal**

*From raw fitness data to coach-approved sports guidance.*

[![Docs](https://img.shields.io/badge/docs-mkdocs--material-blue)](https://tiet-ucs503.github.io/fitforge)
[![Course](https://img.shields.io/badge/course-UCS503P-orange)]()

---

## What is FitForge?

Schools run fitness tests regularly, but the results usually end up in a
notebook or a spreadsheet and go nowhere — no one compares a student's
numbers over time, and no one flags students who might genuinely be good
at a sport.

FitForge is a web platform that takes a student's general fitness
assessment (strength, endurance, flexibility, speed-agility, BMI,
attendance, motivation) and turns it into:

1. A leakage-checked **fitness-level prediction** with calibrated
   class probabilities (Decision Tree / Random Forest compared on the
   same holdout set).
2. **Sport-suitability guidance** — 2–3 recommended sports with a
   plain-language reason.

Every prediction is held back from students and parents until a
**coach explicitly approves or overrides it** — the model assists, it
never decides.

## Team

| Name | Roll No. | Batch |
|---|---|---|
| Kiratpreet Kaur | 1024030402 | 3C31 |
| Prisha Goyal | 1024030404 | 3C31 |

## Repository Structure

| Folder | Contents |
|---|---|
| `project-proposal/` | Initial proposal — problem, planned approach, evaluation targets |
| `project-report-prototype-stage/` | Mid-semester prototype report — what was built and learned so far |
| `project-report-final/` | Final report — delivered results, measured against the proposal |
| `reports/` | Final presentation (PPTX) |
| `code/` | Source code — React/Vite frontend, Node.js/Express backend, Python/scikit-learn ML service |
| `docs/` | Full project documentation (see below) |

All three reports are written in LaTeX using the official course
template style and compiled to PDF alongside the `.tex` source.

## Documentation

The `docs/` folder is a full mkdocs site covering the project topic by
topic — problem statement, requirements, architecture, ML methodology,
database design, and scope. Locally:

```shell
make docs
```

Any push to `main` triggers CI/CD (`.github/workflows/mkdocs.yml`) to
build and publish the docs site automatically.

Quick links (readable directly on GitHub too):

- [Project Overview](docs/project-overview.md)
- [Requirements](docs/requirements.md)
- [System Architecture](docs/architecture.md)
- [ML Model Plan](docs/ml-model-plan.md)
- [Database Design](docs/database-design.md)
- [Methodology & Testing](docs/methodology-testing.md)
- [Scope](docs/scope.md)

## Core Design Principle: Two-Tier Data Strategy

- **Tier 1 — General Athleticism (current scope):** a single universal
  fitness battery for every student, used to recommend suitable sports.
- **Tier 2 — Sport-Specific KPIs (future scope):** a small, per-sport
  indicator set for students funnelled into a specific sport squad,
  added incrementally once Tier 1 is stable.

This split exists specifically to avoid a system that's too complex for
a coach to actually use — see [Scope](docs/scope.md) for the full
reasoning.

## Quick Start with Docker (Recommended)

Run the entire application (React frontend, Node backend API, Python ML pipeline, and SQLite persistence) with a single command:

```bash
docker-compose up --build
```

- **Frontend Application:** [http://localhost:5173](http://localhost:5173) or [http://localhost](http://localhost)
- **Backend API & Health:** [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **Demo Credentials:**
  - **Coach:** `coach@fitforge.edu` / `password123` (or click "Coach Rahul" 1-click pill)
  - **Student:** Roll No `STU-001` / `password123` (or click "Student Arjun")
  - **Parent:** Roll No `STU-001` / `password123` (or click "Parent Arjun")
  - **School Admin:** `admin@fitforge.edu` / `password123`

---

## Local Development (Without Docker)

### 1. Backend & ML Service
```bash
cd code/backend
npm install
npm run migrate
npm run seed
npm start
```

### 2. Frontend Application
```bash
cd code/frontend
npm install
npm run dev
```

---

## What's Actually Built (Production Ready)

- **Random Forest ML Classification & Transparent Attribution:** Calibrated classifier with physiological feature attributions, strict 0% deficit gating, and Tier-1 foundational remedial conditioning protocols.
- **Role-Based Portals (RBAC):** Dedicated views for Coach, Student, Parent, and Admin. Students & Parents authenticate using unique Roll Numbers (`STU-001`, `STU-002`) with strict dossier privacy locking.
- **Fluid Athletic Intelligence Dashboard:** Full-width 1720px responsive UI with "What-If" simulator, previous-vs-current assessment delta cards, and National Khelo India talent battery standards.
- **Relational Persistence & Auditing:** SQLite database with 5 structured tables, automated migrations, seeders, and coach approval workflows.
- **One-Click Official PDF Dossier:** Client-side athletic assessment report generation with transparent formula breakdowns.
- **Docker Containerization:** Multi-stage production container builds with Nginx reverse proxying and volume persistence.

## License

See [`LICENSE`](LICENSE).
