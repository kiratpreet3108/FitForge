# PROJECT PROPOSAL
## FitForge
### AI-Powered Grassroots Athletic Talent Identification & Predictive Training Prescription Platform

| Item | Details |
| :--- | :--- |
| **Course** | UCS503 Software Engineering (Project Lab) |
| **Institute** | Thapar Institute of Engineering & Technology, Patiala (CSE Department) |
| **Group** | 3C31 |
| **Team members** | Kiratpreet Kaur (1024030402), Prisha Goyal (1024030404) |
| **Faculty guide** | Mr. Hardik |

---

## 1. Background
Talent identification in schools, sports academies, and grassroots programs is still largely done by eye. Coaches pick athletes on visual impression, and physical test results sit in paper registers or scattered spreadsheets. FitForge is a full-stack platform that brings standardized, age-normed fitness testing, explainable machine-learning scoring, and structured training prescriptions into one system. It is designed around the Khelo India National Physical Fitness Battery standards.

## 2. Problem Statement
The project addresses four gaps in current talent identification:
1. **Subjective bias**: Coaches often select athletes based on visual impressions rather than standardized, age-normed biometric percentiles.
2. **Black-box ML**: Automated recommendations are rejected when they cannot explain why an athlete suits a sport or which physical deficit is holding them back.
3. **No actionable remediation**: Diagnostic tests without structured prescriptions leave athletes without a clear conditioning plan.
4. **Data isolation**: Assessment records are not tracked over time, so seasonal development and growth spurts are lost.

## 3. Proposed Solution
FitForge combines a testing workflow, scientific benchmarking, and machine learning into a single web application with the following components:
- **Biometric ingestion**: A mobile-friendly form for coaches to enter the 14 standardized battery metrics, with validation against physiological limits before anything is saved.
- **Benchmarking**: Results are shown on an 8-axis physiological radar against national age-cohort percentiles.
- **Explainable ML**: A Random Forest classifier suggests suitable sports (Track, Boxing, Football, Wrestling), and a polynomial regressor forecasts performance over 6 to 24 months. SHAP-based explanations show which metrics drove each result.
- **Human-in-the-loop override**: Coaches can accept, adjust, or override any ML output, with a mandatory reason and a permanent audit record.
- **Prescriptions and drill arena**: Each drill prescription is tied to acute-to-chronic workload limits, and an interactive 3D arena shows joint kinematics and execution tempo.

## 4. Objectives
- Replace subjective selection with standardized, age-normed scoring using the 14-test SAI national battery.
- Provide a dual ML scoring system that is accurate and explainable, with validation accuracy above 90% for the sport classifier.
- Generate personalized, automatically scheduled drill prescriptions that stay within a safe workload range (ACWR 0.8 to 1.3).
- Keep every coach decision traceable through an immutable audit trail.
- Store longitudinal assessment history so progress can be tracked across seasons.

## 5. Scope
### 5.1 In scope
- Assessment entry, validation, and storage for the 14 battery tests (sprint, endurance, power, agility, anthropometry).
- SAI benchmark percentiles, radar visualization, and sport suitability with trajectory forecasting.
- Coach override workflow, drill prescriptions, workload guardrails, and the 3D drill arena.
- Role-based access for athletes, coaches, scouts, medical staff, and administrators, with JWT authentication and an audit ledger.
- Containerized deployment with Docker.

### 5.2 Out of scope
- Hardware integration with wearable sensors or timing gates; test data is entered manually.
- Medical diagnosis. FitForge flags workload and injury-risk indicators for review by qualified staff.

## 6. Users and Roles
| Role | Main activity |
| :--- | :--- |
| **Athlete** | Tracks physical progress, views SAI percentiles, and follows 3D drill regimens. |
| **Coach** | Conducts assessments, reviews AI scores, applies clinical overrides, and assigns training volume. |
| **Scout / Analyst** | Filters talent cohorts across sports, age brackets, and percentiles. |
| **Medical Staff** | Monitors fatigue indices, reviews injury-risk flags, and clears athletes for training. |
| **Administrator** | Manages users, rosters, and permissions, and exports reports. |

## 7. Technology Stack
| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18 (Vite), Tailwind CSS, Recharts (radar charts), Three.js (3D drill arena) |
| **Backend API** | Node.js 20 with Express; JWT authentication and role-based access control; Joi input validation |
| **ML service** | Python with Flask; scikit-learn Random Forest and polynomial regression; SHAP explanations |
| **Data** | SQLite with ACID transactions for athlete records, SAI benchmark store, and audit ledger |
| **Deployment** | Docker containers |

## 8. Methodology and Deliverables
The project follows the standard software engineering lifecycle taught in UCS503. Each stage produces a defined deliverable:
| Phase | Activities | Deliverables |
| :--- | :--- | :--- |
| **1. Project selection** | Problem analysis, project bid, overview | Project overview and software bid |
| **2. Requirements** | Elicitation, use cases, DFD levels 0 to 2, user stories and story cards | Use-case templates, DFDs, SRS in IEEE format |
| **3. Design** | Class, sequence, collaboration, and state chart diagrams | UML design set with at least two significant cases per diagram |
| **4. Implementation** | Frontend, backend API, ML service, database, component and deployment design | Working application, component and deployment diagrams, screenshots |
| **5. Testing** | Test plan, black-box (BVA, equivalence partitioning), white-box (cyclomatic complexity), API tests | Test plan, test case specifications, test execution reports, peer test report |

## 9. Testing and Success Criteria
The project will be considered successful if it meets the following measurable targets:
- All automated test suites pass, with a 100% pass rate.
- All 24 REST endpoints are verified against their contracts.
- Sport classifier validation accuracy above 90%.
- Workload guardrail enforced: prescriptions keep acute-to-chronic ratio within 0.8 to 1.3.
- Every UML diagram in the design set is complete and consistent with the implemented system.

## 10. Risks and Mitigation
| Risk | Mitigation |
| :--- | :--- |
| ML accuracy depends on the quality and size of the training data | Validate with held-out data and report confidence intervals; keep a human override for every result |
| Benchmark norms may not cover every age group or sport | Use the stored SAI norm tables and flag cases outside the available data |
| Scope grows beyond the semester | Deliver the core assessment-to-prescription pipeline first; treat extras such as the 3D arena as enhancements |
| Sensitive athlete data could be exposed | Enforce RBAC, short-lived JWT tokens, ownership checks, and an audit trail |
| Integration problems between frontend, API, and ML service | Define API contracts early and test each endpoint separately |

## 11. Expected Outcomes
At the end of the project, the team will deliver a working FitForge application with its design and test documentation. It will show how standardized testing, explainable ML, and coach oversight can work together. The system can serve as a foundation for schools and academies that want a data-driven and transparent way to identify and develop athletes.

## 12. Conclusion
FitForge addresses a real gap between sports testing and training decisions. By combining standardized benchmarks, explainable machine learning, and coach oversight in one platform, it offers a practical and traceable approach to grassroots talent identification.
