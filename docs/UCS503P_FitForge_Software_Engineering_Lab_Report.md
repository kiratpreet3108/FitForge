# THAPAR INSTITUTE OF ENGINEERING & TECHNOLOGY, PATIALA
## COMPUTER SCIENCE & ENGINEERING DEPARTMENT
### UCS503P: SOFTWARE ENGINEERING LABORATORY
---
# LAB MANUAL DOSSIER & COMPREHENSIVE PROJECT REPORT
### **Project Title:** FitForge — Intelligent Athletic Talent Identification & Prescription Platform
**Academic Term:** Fifth Semester, B.E. Computer Engineering  
**Course Code:** UCS503P  
**Department:** Computer Science and Engineering Department (CSED)  
**Institution:** Thapar Institute of Engineering & Technology, Patiala - 147004, Punjab, India  

---

## TABLE OF CONTENTS

- **1. Project Overview & Executive Summary**
- **2. Requirements & Modeling**
  - 2.1 Use Cases
    - 2.1.1 Use-Case Diagrams (Standard UML Notation with `<<includes>>` & `<<extends>>`)
    - 2.1.2 Use Case Templates (`(AA)`, `(SR)`, `(SA)` Task Breakdown)
  - 2.2 Activity Diagram and Swimlane Diagrams (UML 2 Multi-Role Workflows)
  - 2.3 Data Flow Diagrams (DFDs)
    - 2.3.1 DFD Level 0 (Context Diagram)
    - 2.3.2 DFD Level 1 (System Decomposition)
    - 2.3.3 DFD Level 2 (Subsystem Functional Decomposition)
  - 2.4 Software Requirement Specification (SRS) in IEEE 830-1998 Format
  - 2.5 User Stories and Story Cards (Agile INVEST & Fibonacci Sizing)
- **3. Design Phase (At least two significant cases of each diagram)**
  - 3.1 Class Diagram (Structural Domain Architecture)
  - 3.2 Sequence Diagrams
    - Case 1: Assessment Entry, ML Model Classification, and Deficit Attribution
    - Case 2: Coach Adjudication, Override, and Remedial Plan Publication
  - 3.3 Collaboration Diagrams (UML 2 Communication Diagrams)
    - Case 1: Real-Time Assessment Processing & ML Inference
    - Case 2: Coach Override & Database Transaction Persistence
  - 3.4 State Chart Diagrams
    - Case 1: Assessment Record Lifecycle State Machine
    - Case 2: Student Athlete Profile & Specialization Lifecycle State Machine
- **4. Implementation**
  - 4.1 Component Diagrams (Modular Service & Interface Boundaries)
  - 4.2 Deployment Diagrams (Hardware Node & Execution Environment Mapping)
  - 4.3 Screenshots & UI Walkthrough (System Interface Demonstration)
- **5. Testing**
  - 5.1 Test Plan (Master Test Strategy & Quality Governance)
  - 5.2 Test Cases
    - 5.2.1 Black-Box Testing: Equivalence Partitioning (EP) & Boundary Value Analysis (BVA)
    - 5.2.2 White-Box Testing: Basis Path Testing & Cyclomatic Complexity ($V(G) = E - N + 2$)
    - 5.2.3 Formal Test Execution Sheets (Dr. Ghazy Assassa `Doc: T_01` Standard)
  - 5.3 Test Reports by Peers (Independent Quality Audit & Defect Matrix)

---

# 1. Project Overview & Executive Summary

**FitForge** is a full-stack, machine-learning-augmented athletic talent identification and training prescription platform designed for educational institutions, sports academies, and national grassroots athletic scouting programs (aligned with the **Khelo India National Physical Fitness Battery** standards).

### 1.1 The Problem Statement
Traditional talent identification in academic institutions suffers from:
1. **Subjective Bias & Heuristics:** Coaches often select athletes based on visual impressions rather than standardized, age-normed biometric percentiles.
2. **The "Black-Box" ML Problem:** When automated algorithms are introduced, coaches and parents reject recommendations because the system fails to explain *why* an athlete is suited for a sport and *what specific physical deficit* prevents them from excelling in their preferred sport.
3. **Absence of Actionable Remediation:** Diagnostic tests without structured prescriptions leave athletes stranded. Athletes need personalized, structured conditioning regimens (e.g., exactly 180–200 min/week) to eliminate target deficits.
4. **Data Isolation:** Physical assessment records remain in paper registries or fragmented spreadsheets without longitudinal tracking across academic semesters.

### 1.2 The FitForge Solution
FitForge resolves these challenges through an engineering architecture combining:
- **Zero-Deficit Machine Learning Attribution:** An interpretable decision-tree and random-forest classifier that evaluates an athlete's physical battery, checks metric benchmarks, and flags deficits with exact percentage gaps (e.g., `Sprint: 0% deficit (Qualified)`, `Cardio 600m: 14.3% deficit (Primary Gap)`).
- **Human-in-the-Loop Coach Override:** Coaches retain professional autonomy to accept, adjust, or completely override automated ML classifications with mandatory audit logging.
- **Dynamic "What-If" Sensitivity Simulator:** Athletes and coaches can manipulate physical performance sliders in real time to simulate how a 0.5-second improvement in sprint or 5 extra push-ups alters sport suitability probabilities.
- **Longitudinal Delta Tracking:** Direct delta calculation against each student's historical assessments across semesters.
- **High-Performance Architecture:** Express.js REST API with SQLite ACID persistence, React 18 frontend with a 1720px widescreen dashboard, and containerized Docker deployment.

---

# 2. Requirements & Modeling

## 2.1 Use Cases

### 2.1.1 Use-Case Diagrams

The Use Case model defines the functional boundary of FitForge and its interactions with four primary human actors and one autonomous subsystem actor:
1. **Coach / Physical Educator:** Records assessments, reviews ML guidance, performs overrides, prescribes conditioning plans.
2. **Student Athlete:** Authenticates via Roll Number (`STU-XXXX`), views personal athletic dossier, explores the "What-If" simulator.
3. **Parent / Guardian:** Inspects athlete progress, reviews physical growth percentiles and remedial workout assignments.
4. **School Administrator:** Manages student enrollments, rosters, age cohorts, and exports departmental analytical summaries.
5. **Automated ML Classification Engine (Subsystem Actor):** Computes normalized feature vectors, executes multi-sport inference, and computes zero-deficit feature attributions.

> **Note on Departmental UML Standards (TIET CSED):** As prescribed in departmental coursework, inclusion dependencies are stereotyped as `<<includes>>` and extension dependencies as `<<extends>>`.

```mermaid
flowchart TD
    subgraph FitForge_Boundary ["FitForge System Boundary"]
        UC1(["UC-01: Authenticate via Credentials / Roll No"])
        UC2(["UC-02: Record Khelo India Fitness Battery"])
        UC3(["UC-03: Compute Age/Gender Benchmark Percentiles"])
        UC4(["UC-04: Generate ML Sport Recommendation & Deficit Gap"])
        UC5(["UC-05: Review & Modify Guidance (Coach Override)"])
        UC6(["UC-06: Prescribe 180-200 min/wk Remedial Plan"])
        UC7(["UC-07: View Student Athletic Dossier & History"])
        UC8(["UC-08: Execute 'What-If' Metric Sensitivity Simulation"])
        UC9(["UC-09: Export Official Performance Summary (PDF/JSON)"])
        UC10(["UC-10: Manage School Rosters & Cohorts"])

        UC2 -.->|"<<includes>>"| UC1
        UC3 -.->|"<<includes>>"| UC2
        UC4 -.->|"<<includes>>"| UC3
        UC5 -.->|"<<extends>>"| UC4
        UC6 -.->|"<<extends>>"| UC5
        UC7 -.->|"<<includes>>"| UC1
        UC8 -.->|"<<extends>>"| UC7
        UC9 -.->|"<<extends>>"| UC7
        UC10 -.->|"<<includes>>"| UC1
    end

    Coach["👤 Coach / PE Teacher"]
    Student["👤 Student Athlete"]
    Parent["👤 Parent / Guardian"]
    Admin["👤 School Administrator"]
    MLEngine["⚙️ ML Engine Subsystem"]

    Coach --> UC1
    Coach --> UC2
    Coach --> UC5
    Coach --> UC6
    Coach --> UC7
    Coach --> UC9

    Student --> UC1
    Student --> UC7
    Student --> UC8

    Parent --> UC1
    Parent --> UC7

    Admin --> UC1
    Admin --> UC10

    UC4 --- MLEngine
```

---

### 2.1.2 Use Case Templates

As mandated by course guidelines, all use case templates follow the formal multi-column specification detailing Actor Actions `(AA)`, System Responses `(SR)`, and System Actions `(SA)`.

#### Use Case Template 1: UC-02 Record & Evaluate Khelo India Physical Assessment

| Field | Specification |
|---|---|
| **Use Case ID** | **UC-02** |
| **Use Case Name** | Record & Evaluate Khelo India Physical Assessment |
| **Primary Actor** | Physical Education Teacher / Coach |
| **Secondary Actor** | Automated ML Classifier Subsystem |
| **Preconditions** | 1. Coach is successfully logged into the FitForge portal.<br>2. Student profile exists with valid Roll Number (`STU-XXXX`), Age, and Gender in the database. |
| **Postconditions** | 1. Physical metrics recorded in `assessments` table.<br>2. Automated ML sport suitability scores and primary deficit gaps persisted in `recommendations` table.<br>3. Status marked as `Pending Review`. |
| **Trigger** | Coach selects an athlete from the class roster and initiates a "New Physical Assessment". |

##### Main Success Scenario (Typical Flow):
| Step | Actor Action `(AA)` | System Action `(SA)` | System Response `(SR)` |
|---|---|---|---|
| 1 | Coach selects target student roll number and confirms demographic data. `(AA)` | | Portal retrieves previous historical baseline metrics from DB. `(SR)` |
| 2 | Coach enters raw scores for the 7 Khelo India battery tests: Height (cm), Weight (kg), 50m Sprint (s), 600m Run/Walk (s), Sit & Reach (cm), Push-ups (reps), and 4x10m Shuttle Run (s). `(AA)` | | Form validates metric inputs against biological boundary constraints in real time. `(SR)` |
| 3 | Coach clicks "Run AI Classification & Diagnostic". `(AA)` | Backend invokes `MLInferenceBridge.js`, executes Python model pipeline with normalized feature vector. `(SA)` | Portal displays animated calculation spinner: "Processing Khelo India Benchmarks..." `(SR)` |
| 4 | | Algorithm stratifies scores by Age/Gender percentiles, determines zero-deficit status, and computes sport probabilities. `(SA)` | Portal renders Top 3 Sport Recommendations with Primary Deficit Gaps and Delta comparison cards. `(SR)` |
| 5 | Coach reviews the output and clicks "Save Assessment". `(AA)` | Backend commits records into SQLite DB inside a serializable transaction. `(SA)` | Portal displays green confirmation toast: "Assessment #X saved successfully. Awaiting final coach authorization." `(SR)` |

##### Alternative Flows:
- **3a. Boundary Input Validation Failure:**
  - 3a1. Coach inputs an out-of-range value (e.g., 50m Sprint = 1.2s or Push-ups = -5).
  - 3a2. System Response `(SR)`: Highlight faulty input field in red, display inline alert: *"Input out of valid biological human range (4.0s - 25.0s). Please re-verify."*
  - 3a3. Flow resumes at Step 2.
- **4a. ML Subprocess Execution Timeout / Error:**
  - 4a1. Python process fails to spawn or returns non-zero exit code.
  - 4a2. System Action `(SA)`: Backend catches subprocess error, activates rule-based heuristic fallback engine (`heuristicClassifier.js`).
  - 4a3. System Response `(SR)`: System displays warning badge *"ML engine offline — scored via deterministic rule engine"*, allowing the coach to proceed without interruption.

---

#### Use Case Template 2: UC-05 Review, Modify Guidance & Prescribe Remedial Plan (Coach Override)

| Field | Specification |
|---|---|
| **Use Case ID** | **UC-05** |
| **Use Case Name** | Review, Modify Guidance & Prescribe Remedial Plan (Coach Override) |
| **Primary Actor** | Physical Education Teacher / Head Coach |
| **Preconditions** | Physical assessment has been processed by ML engine and status is `Pending Review`. |
| **Postconditions** | Recommendation status updated to `Approved` or `Overridden`; weekly 180–200 min training schedule generated; audit trail written to `audit_logs` table. |

##### Main Success Scenario (Typical Flow):
| Step | Actor Action `(AA)` | System Action `(SA)` | System Response `(SR)` |
|---|---|---|---|
| 1 | Coach reviews ML recommended sport (e.g., Basketball: 86.4%, Primary Deficit: Push-ups 18.2% gap). `(AA)` | | Interface displays metric breakdown and target benchmark thresholds. `(SR)` |
| 2 | Coach decides athlete possesses tactical mindset for Football despite lower ML score and selects "Coach Override". `(AA)` | | System renders override modal with Sport Selection dropdown and Mandatory Justification textarea. `(SR)` |
| 3 | Coach selects Football as Primary Sport, inputs technical justification (*"High tactical positioning and exceptional lateral agility compensating for upper body push strength"*). `(AA)` | | System recalculates remedial focus based on the newly selected target sport. `(SR)` |
| 4 | Coach toggles Remedial Conditioning Duration to 180–200 min/week across 3 weekly sessions. `(AA)` | | Interface auto-generates specific drills (e.g., Plyometrics, Interval Sprints, Core Plank progression). `(SR)` |
| 5 | Coach clicks "Confirm & Publish to Student Dossier". `(AA)` | Backend writes override flags, justification note, and remedial schedule to database, and appends audit log record. `(SA)` | Interface updates assessment status to `Overridden (Coach Verified)` with blue verification badge. `(SR)` |

---

#### Use Case Template 3: UC-07 Authenticate via Roll Number & View Private Athletic Dossier

| Field | Specification |
|---|---|
| **Use Case ID** | **UC-07** |
| **Use Case Name** | Authenticate via Roll Number & View Private Athletic Dossier |
| **Primary Actor** | Student Athlete / Parent |
| **Preconditions** | Student is registered in the school system with an assigned roll number (e.g., `STU-1001`). |
| **Postconditions** | Student accesses personalized, read-only performance portal with historical charts and simulator. |

##### Main Success Scenario (Typical Flow):
| Step | Actor Action `(AA)` | System Action `(SA)` | System Response `(SR)` |
|---|---|---|---|
| 1 | Student navigates to FitForge login page and selects "Student / Parent Portal". `(AA)` | | Login screen shows single Roll Number input field with format mask `STU-XXXX`. `(SR)` |
| 2 | Student enters valid Roll Number `STU-1002` and clicks "Access Dossier". `(AA)` | Backend executes regex match `^STU-\d+$` and queries `students` joined with latest `assessments`. `(SA)` | System redirects user to dedicated Student Performance View. `(SR)` |
| 3 | | Backend formats radar chart scores, benchmark percentiles, delta cards, and prescribed remedial plan. `(SA)` | Student views interactive athletic card, Top Recommended Sport, Deficit breakdown, and Weekly Workout Schedule. `(SR)` |
| 4 | Student adjusts the "What-If Sprint Slider" from 8.2s down to 7.6s. `(AA)` | Client-side reactive math model recalculates predicted sport suitability score dynamically. `(SA)` | Screen updates Football probability from 72% to 88% and removes the sprint deficit warning badge. `(SR)` |

---

## 2.2 Activity Diagram and Swimlane Diagrams

The Activity Diagram captures the operational workflow of the athletic assessment and prescription lifecycle across 5 distinct architectural swimlanes:
1. **Coach / Physical Educator**
2. **FitForge Frontend (React Single Page App)**
3. **Backend API Gateway (Node/Express Server)**
4. **Python ML Engine Subprocess**
5. **SQLite Relational Database**

Strict UML 2 semantics are applied:
- **Fork Node (Horizontal Bar):** Initiates parallel baseline metric computation and percentile ranking.
- **Join Node (Horizontal Bar):** Synchronizes parallel threads prior to ML classification.
- **Decision Diamond:** Evaluates conditional branches (e.g., validation checks, coach override decisions).
- **Merge Diamond:** Formally consolidates alternate execution paths into a single activity flow (avoiding direct multi-arrow transitions into actions).

```mermaid
flowchart TD
    subgraph Coach_Lane ["PE Coach / Physical Educator"]
        A([Start: Initiate Evaluation]) --> B[Select Student from Roster]
        B --> C[Administer 7 Khelo India Tests]
        C --> D[Input Test Metrics into Portal]
        U[Review ML Diagnostics & Deficit Badges]
        V{Accept ML Guidance?}
        W[Click Direct Approve]
        X[Input Manual Override & Technical Justification]
        Y[Configure 180-200 min/wk Remedial Regimen]
        Z[Publish Final Athlete Dossier]
    end

    subgraph Frontend_Lane ["FitForge Web Application (React)"]
        D --> E[Client-side Input Validation]
        E --> F{Inputs Valid?}
        F -- No --> G[Render Red Validation Errors]
        G --> D
        F -- Yes --> H[Transmit POST /api/assessments Payload]
        T[Render Suitability Scores & Deficit Gap Cards]
        T --> U
        AA[Render Confirmation Banner & Updated Dossier]
        AA --> AB([End: Assessment Finalized])
    end

    subgraph Backend_Lane ["API Gateway & Controller (Express)"]
        H --> I[Verify Session & Role Authority]
        I --> J[Fork: Parallel Processing]
        K1[Compute Anthropometric BMI & Ratios]
        K2[Query Age/Gender National Standard Norms]
        L[Join: Synchronize Feature Vector]
        M[Spawn Python ML Subprocess with JSON Vector]
        S[Format Diagnostic Response Payload]
        S --> T
        AC[Process Approval / Override Payload]
        AC --> AD[Log Action to Audit Trail]
    end

    subgraph ML_Lane ["Python ML Inference Subprocess"]
        M --> N[Load Pre-trained Random Forest Model]
        N --> O[Execute Predict_Proba for 10 Sports]
        O --> P[Execute Zero-Deficit Feature Attribution]
        P --> Q[Calculate Primary Gap % vs Benchmark]
        Q --> R[Return Structured JSON to Stdout]
        R --> S
    end

    subgraph Database_Lane ["SQLite Database Storage"]
        K2 -.->|Query Norms| DB1[(Benchmark Tables)]
        J --> K1
        J --> K2
        K1 --> L
        K2 --> L
        AD --> DB2[(Assessments & Recommendations)]
        AD --> DB3[(Audit Logs)]
        DB2 --> Z
        Z --> AA
    end

    V -- Yes --> W
    V -- No --> X
    W --> MergeDecision{Merge Decision}
    X --> MergeDecision
    MergeDecision --> Y
    Y --> AC
```

---

## 2.3 Data Flow Diagrams (DFDs)

Following the standard **DeMarco & Yourdon** structured process modeling notation:
- **External Entity:** Represented as a labeled rectangle.
- **Process:** Represented as a circle / soft rectangle with numeric identification.
- **Data Store:** Represented by open parallel horizontal lines with a `D#` identifier.
- **Data Flow:** Labeled directional arrows representing data packets.

### 2.3.1 DFD Level 0: Context Diagram

The Level 0 Context Diagram establishes the global boundary of the FitForge platform, showing all inbound and outbound data streams between external stakeholder entities and the central system process.

```mermaid
flowchart LR
    CoachEntity["Coach / PE Teacher"]
    StudentEntity["Student Athlete / Parent"]
    AdminEntity["School Administrator"]
    
    SystemProcess(("0.0 <br/><b>FitForge System</b><br/>Talent Identification &<br/>Remedial Prescription"))
    
    CoachEntity -->|Raw Fitness Battery Metrics, Coach Overrides, Custom Drills| SystemProcess
    SystemProcess -->|ML Suitability Cards, Zero-Deficit Diagnostics, Audit Status| CoachEntity
    
    StudentEntity -->|Student Roll Number (STU-XXXX), What-If Metric Changes| SystemProcess
    SystemProcess -->|Athletic Dossier, Benchmark Percentiles, 180-200min Workout Plan| StudentEntity
    
    AdminEntity -->|Roster CSV Uploads, Academic Cohorts, Standard Thresholds| SystemProcess
    SystemProcess -->|Departmental Analytics, Longitudinal Talent Distribution Reports| AdminEntity
```

---

### 2.3.2 DFD Level 1: System Decomposition

The Level 1 DFD decomposes Process 0.0 into five interconnected functional subsystems, detailing how data flows to and from persistent storage entities.

```mermaid
flowchart TD
    Coach["Coach"]
    Student["Student"]
    Admin["Administrator"]

    P1(("1.0<br/>Authentication &<br/>Role Validation"))
    P2(("2.0<br/>Fitness Battery<br/>Ingestion & Norming"))
    P3(("3.0<br/>ML Classification &<br/>Deficit Gating"))
    P4(("4.0<br/>Coach Adjudication<br/>& Plan Synthesis"))
    P5(("5.0<br/>Dossier Generation<br/>& Simulation Engine"))

    D1[("D1: Users & Credentials")]
    D2[("D2: Student Master Profiles")]
    D3[("D3: National Khelo India Standards")]
    D4[("D4: Assessment Records")]
    D5[("D5: Recommendations & Overrides")]
    D6[("D6: Audit Trail Logs")]

    Coach -->|Login Credentials| P1
    Student -->|Roll Number STU-XXXX| P1
    Admin -->|Admin Credentials| P1
    P1 <-->|Verify Credential Hashes| D1
    P1 -->|Authenticated Session Token| Coach
    P1 -->|Authenticated Student Session| Student

    Coach -->|Raw Metric Entries| P2
    P2 <-->|Fetch Student Age/Gender| D2
    P2 <-->|Fetch Benchmark Percentiles| D3
    P2 -->|Standardized Assessment Vector| D4
    P2 -->|Normalized Feature Vector| P3

    P3 -->|Evaluate Model Weights| P3
    P3 -->|Raw Model Probabilities & Deficit Gaps| D5
    P3 -->|Diagnostic Summary| Coach

    Coach -->|Approval / Override & Justification| P4
    P4 -->|Write Final Approved Recommendation| D5
    P4 -->|Write Action Stamp| D6
    P4 -->|Prescribed 180-200 min/wk Plan| D5

    Student -->|Request Dossier / What-If Slider Values| P5
    P5 <-->|Read Historical Performance & Plan| D4
    P5 <-->|Read Approved Recommendation| D5
    P5 -->|Interactive Dossier & Delta Cards| Student
```

---

### 2.3.3 DFD Level 2: Decomposition of Process 3.0 (ML Classification & Deficit Gating)

Process 3.0 is the analytical core of FitForge. It is decomposed below into three granular sub-processes.

```mermaid
flowchart LR
    subgraph Decomposed_P3 ["Decomposition of Process 3.0"]
        P31(("3.1<br/>Feature Vector<br/>Standardization"))
        P32(("3.2<br/>Multi-Sport<br/>Inference Engine"))
        P33(("3.3<br/>Zero-Deficit<br/>Attribution Analyzer"))
    end

    InVector["Normalized Feature Vector (from P2.0)"] --> P31
    D3Norms[("D3: Khelo India Standards")] <-->|Age/Gender Baseline Cutoffs| P31

    P31 -->|Scaled Standardized Vector| P32
    P32 -->|10-Sport Probability Distribution| P33
    P31 -->|Z-Score Deviation Array| P33

    P33 -->|Primary Deficit Gap %, Qualification Flags| OutResults["Diagnostic Output (to D5 & P4.0)"]
```

- **Process 3.1 (Feature Vector Standardization):** Receives raw biometric inputs and transforms them into standardized z-scores based on age- and gender-stratified national Khelo India normative distributions.
- **Process 3.2 (Multi-Sport Inference Engine):** Executes pre-trained scikit-learn models (Random Forest / CART Decision Tree) over the standardized feature vector to compute an unconstrained probability distribution across 10 target sports.
- **Process 3.3 (Zero-Deficit Attribution Analyzer):** Evaluates every metric against the sport's prerequisite qualification thresholds. If an athlete meets all criteria, the sport is tagged with `0% deficit (Qualified)`. If an essential metric falls below threshold, the exact gap percentage is computed:
  $$\text{Deficit Gap \%} = \left(\frac{\text{Benchmark Threshold} - \text{Athlete Actual}}{\text{Benchmark Threshold}}\right) \times 100$$
  The maximum deficit is tagged as the **Primary Deficit Gap**.

---

## 2.4 Software Requirement Specification (SRS) in IEEE Format

This specification conforms strictly to the **IEEE Std 830-1998 Recommended Practice for Software Requirements Specifications**.

### 1. Introduction
- **1.1 Purpose:** The purpose of this document is to provide a complete, unambiguous specification of the functional and non-functional requirements for the **FitForge Intelligent Athletic Talent Identification & Prescription Platform**.
- **1.2 Scope:** FitForge automates physical fitness testing data collection, executes algorithmic sport talent identification, explains performance bottlenecks through zero-deficit feature attribution, supports coach adjudication and overrides, and generates structured 180–200 min/week remedial conditioning plans for school athletes.
- **1.3 Definitions, Acronyms, and Abbreviations:**
  - **BVA:** Boundary Value Analysis
  - **EP:** Equivalence Partitioning
  - **Khelo India Battery:** Standardized national test battery (50m Sprint, 600m Run, Sit & Reach, Push-ups, Shuttle Run 4x10m, Height, Weight).
  - **NFR:** Non-Functional Requirement
  - **Primary Deficit:** The single physical metric exhibiting the largest negative percentage deviation from the target sport's benchmark.
  - **SRS:** Software Requirements Specification
  - **Zero-Deficit Gating:** Logical rule ensuring an athlete is classified as fully qualified for a sport only when no critical metric falls below standard.

### 2. Overall Description
- **2.1 Product Perspective:** FitForge is a self-contained, containerized web application comprising an interactive Single Page Application (SPA) frontend, an Express.js API gateway, a Python scikit-learn ML subsystem, and an embedded SQLite relational database.
- **2.2 User Characteristics:**
  - *Coaches / PE Teachers:* Familiar with athletic training and physical test administration; require high data entry speed, clear visual charts, and override authority.
  - *Students / Parents:* Require a simple, friction-free login (single roll-number lookup) and visually engaging, easy-to-read progress reports without technical jargon.
  - *School Administrators:* Require institutional auditability, data export capability, and roster management.
- **2.3 Operating Environment:**
  - Host OS: Linux (Ubuntu 22.04 LTS), Windows 10/11, macOS.
  - Runtime: Node.js v20.x, Python 3.10+, Docker Engine 24.x+.
  - Client Browser: Modern evergreen browsers (Chrome 115+, Firefox 115+, Safari 16+, Edge 115+).

### 3. Specific Requirements

#### 3.1 Functional Requirements (FR)

| Req ID | Requirement Title | Detailed Description | Priority |
|---|---|---|---|
| **FR-01** | Dual-Mode Authentication | The system shall authenticate Coaches via username/password with bcrypt hashing and authenticate Students/Parents via validated Roll Number (`STU-XXXX`). | Mandatory |
| **FR-02** | Physical Battery Ingestion | The system shall capture all 7 Khelo India fitness tests with client- and server-side range validation checks. | Mandatory |
| **FR-03** | Benchmark Percentile Mapping | The system shall map raw scores to age- (9–17 years) and gender-stratified national percentile rankings. | High |
| **FR-04** | ML Multi-Sport Classification | The system shall compute suitability probability distributions across at least 10 sports using pre-trained ML models. | Mandatory |
| **FR-05** | Zero-Deficit Feature Attribution | The system shall identify whether an athlete has 0% deficit for a sport or calculate the exact percentage gap for underperforming metrics, flagging the Primary Deficit. | Mandatory |
| **FR-06** | Coach Adjudication & Override | The system shall permit coaches to override ML recommendations, requiring a selected sport, justification text, and recording an immutable audit entry. | Mandatory |
| **FR-07** | Remedial Plan Generation | The system shall generate a structured 180–200 min/week remedial conditioning schedule specifically targeting the identified primary deficit. | High |
| **FR-08** | Dynamic What-If Simulation | The system shall provide an interactive client-side slider interface allowing users to adjust physical metrics and observe real-time predicted suitability recalculations. | High |
| **FR-09** | Longitudinal Delta Tracking | The system shall compare current assessment scores against previous historical records and display directional improvement/decline delta indicators. | Medium |
| **FR-10** | Athletic Dossier PDF Export | The system shall compile the comprehensive athletic profile, radar chart, suitability rankings, and remedial plan into a printable/downloadable format. | Medium |

#### 3.2 Non-Functional Requirements (NFR)

| Req ID | Category | Metric / Specification |
|---|---|---|
| **NFR-01** | **Performance** | API response latency for assessment calculation shall not exceed 250 ms under a concurrent load of 50 active users. |
| **NFR-02** | **Security** | Passwords must be hashed using bcrypt with salt rounds $\ge 10$. Roll numbers must be sanitized against SQL injection via parameterized prepared statements. |
| **NFR-03** | **Reliability** | The system shall guarantee 99.5% uptime during school operational hours. If the Python ML subprocess fails, the system must gracefully fall back to heuristic rule scoring. |
| **NFR-04** | **Usability** | The user interface shall render responsively on desktop displays up to 1720px widescreen and maintain WCAG 2.1 Level AA color contrast compliance. |
| **NFR-05** | **Data Integrity** | All assessment and override persistence operations must execute within ACID transactions to prevent orphan recommendation records. |
| **NFR-06** | **Maintainability** | The backend architecture shall follow modular Separation of Concerns (Routes $\rightarrow$ Controllers $\rightarrow$ Services $\rightarrow$ Data Access Objects). |

---

## 2.5 User Stories and Story Cards

In adherence to Agile Requirement Engineering principles, each user story conforms to the **INVEST** guidelines (*Independent, Negotiable, Valuable, Estimable, Small, Testable*) and is articulated using the **3 C's framework** (*Card, Conversation, Confirmation*). Sizing is estimated via **Fibonacci Story Points** (1, 2, 3, 5, 8).

### Story Card 1: PE Coach Assessment Entry & Instant Diagnostic (US-01)
- **Story Points:** 5
- **Front of Card:**
  > **As a** School Physical Education Coach,  
  > **I want to** enter an athlete's Khelo India fitness test scores into a single fast-entry form,  
  > **So that** I immediately receive standardized percentiles and AI-identified sport suitability rankings without manual spreadsheet calculations.
- **Back of Card (Confirmation / Acceptance Criteria):**
  - [x] Input fields validate physiological boundaries (e.g., Sprint between 4.0s and 25.0s).
  - [x] System computes age- and gender-normed percentile scores automatically.
  - [x] Top 3 sports are displayed with match probabilities within 1 second.
  - [x] Primary physical deficit is highlighted in an orange badge with exact percentage shortfall.
  - [x] The assessment record is saved in `Draft / Pending Review` state in SQLite.

---

### Story Card 2: Student Athlete Roll-Number Dossier Access (US-02)
- **Story Points:** 3
- **Front of Card:**
  > **As a** High School Student Athlete,  
  > **I want to** log in using only my assigned School Roll Number (`STU-XXXX`),  
  > **So that** I can securely review my athletic strengths, historical progress deltas, and coach-assigned conditioning drills without remembering complex passwords.
- **Back of Card (Confirmation / Acceptance Criteria):**
  - [x] Login accepts roll number matching regex pattern `^STU-\d+$`.
  - [x] System displays a personalized, read-only dashboard.
  - [x] Shows longitudinal delta cards comparing current performance with the previous assessment.
  - [x] Displays a 180–200 min/week weekly workout schedule with specific prescribed exercises.
  - [x] Does not expose administrative or coach override controls.

---

### Story Card 3: Coach Expert Override & Audit Logging (US-03)
- **Story Points:** 8
- **Front of Card:**
  > **As a** Head Athletic Coach,  
  > **I want to** override the automated ML sport recommendation and record my professional justification,  
  > **So that** the system respects qualitative coaching insights (game IQ, leadership, grit) while maintaining an auditable institutional record.
- **Back of Card (Confirmation / Acceptance Criteria):**
  - [x] Override button is accessible only to authenticated users with `coach` or `admin` role.
  - [x] Coach must select a target sport from the approved school sports catalog.
  - [x] System enforces a minimum 15-character written technical justification.
  - [x] Override updates recommendation status to `Overridden (Coach Verified)`.
  - [x] Action is committed to `audit_logs` recording `user_id`, `student_id`, `original_sport`, `overridden_sport`, `timestamp`, and `justification`.

---

### Story Card 4: Interactive What-If Sensitivity Simulator (US-04)
- **Story Points:** 5
- **Front of Card:**
  > **As an** Aspiring Student Athlete or Coach,  
  > **I want to** adjust physical test sliders (e.g., reduce 50m sprint time or increase push-ups),  
  > **So that** I can see exactly how realistic physical improvements eliminate my primary deficit and boost my suitability score for my dream sport.
- **Back of Card (Confirmation / Acceptance Criteria):**
  - [x] Interactive sliders represent each Khelo India test metric.
  - [x] Moving a slider triggers instant (<50ms) client-side recalculation of sport suitability.
  - [x] Deficit percentage dynamically decreases toward 0% as metrics reach benchmark cutoffs.
  - [x] Visual notification alerts the user when zero-deficit qualification threshold is reached.
  - [x] "Reset to Actual" button restores baseline values from the saved assessment.

---

# 3. Design Phase

## 3.1 Class Diagram

The structural design represents the object-oriented domain model implemented in FitForge. It enforces strong encapsulation, typed method contracts, domain aggregations, compositions, and generalizations.

```mermaid
classDiagram
    direction TB

    class User {
        -String userId
        -String username
        -String passwordHash
        -String role
        -DateTime createdAt
        +login(credentials: Object) : Boolean
        +logout() : Void
        +getRole() : String
    }

    class Coach {
        -String coachLicenseId
        -String department
        -String specialization
        +reviewAssessment(assessmentId: String) : Recommendation
        +overrideRecommendation(recId: String, sportId: String, reason: String) : Boolean
        +prescribeRemedialPlan(studentId: String, plan: RemedialPlan) : Boolean
    }

    class Student {
        -String studentId
        -String rollNumber
        -String fullName
        -DateTime dateOfBirth
        -String gender
        -String gradeSection
        +getAge() : Integer
        +getAssessmentHistory() : List~PhysicalAssessment~
        +getLatestDossier() : Object
    }

    class PhysicalAssessment {
        -String assessmentId
        -String studentId
        -DateTime assessmentDate
        -Float heightCm
        -Float weightKg
        -Float sprint50mSec
        -Float run600mSec
        -Float sitAndReachCm
        -Integer pushupsCount
        -Float shuttleRunSec
        -String status
        +calculateBMI() : Float
        +validateMetrics() : Boolean
        +toFeatureVector() : Array~Float~
    }

    class MetricStandard {
        -String standardId
        -String metricName
        -Integer age
        -String gender
        -Float percentile25
        -Float percentile50
        -Float percentile75
        -Float percentile90
        +getPercentile(score: Float) : Float
    }

    class SportModel {
        -String sportId
        -String sportName
        -Map~String, Float~ metricWeights
        -Map~String, Float~ benchmarkCutoffs
        +calculateRawMatch(metrics: PhysicalAssessment) : Float
        +evaluateDeficit(metrics: PhysicalAssessment) : DeficitReport
    }

    class SportRecommendation {
        -String recommendationId
        -String assessmentId
        -String recommendedSport
        -Float matchProbability
        -String primaryDeficitMetric
        -Float primaryDeficitGapPct
        -Boolean isZeroDeficit
        -Boolean isCoachOverridden
        -String overrideJustification
        +markApproved() : Void
        +applyOverride(sport: String, reason: String) : Void
    }

    class RemedialPlan {
        -String planId
        -String recommendationId
        -String targetDeficitMetric
        -Integer totalWeeklyMinutes
        -List~String~ scheduledDrills
        -Integer frequencyPerWeek
        +generateSchedule() : Object
        +exportPlanPDF() : Blob
    }

    class AuditLog {
        -String logId
        -String actorUserId
        -String actionType
        -String targetEntityId
        -String detailsJson
        -DateTime timestamp
        +persist() : Boolean
    }

    User <|-- Coach : Generalization
    User <|-- Student : Generalization
    Coach "1" o-- "0..*" Student : Mentors / Manages
    Student "1" *-- "1..*" PhysicalAssessment : Has Recorded
    PhysicalAssessment "1" --> "1" SportRecommendation : Evaluated Into
    SportRecommendation "1" *-- "0..1" RemedialPlan : Produces
    SportModel "1" ..> PhysicalAssessment : Evaluates
    PhysicalAssessment ..> MetricStandard : Standardized Against
    Coach ..> AuditLog : Generates Entry
```

---

## 3.2 Sequence Diagrams

### Sequence Diagram Case 1: Assessment Entry, ML Classification, and Zero-Deficit Feature Attribution

This scenario illustrates the complete synchronous and asynchronous interaction flow triggered when a Coach inputs test metrics, standardizes feature values, invokes the ML model, and computes zero-deficit diagnostic cards.

```mermaid
sequenceDiagram
    autonumber
    actor Coach as 👤 PE Coach
    participant View as 🖥️ AssessmentView (React)
    participant Auth as 🛡️ AuthMiddleware
    participant AC as ⚙️ AssessmentController
    participant DB as 🗄️ SQLite Database
    participant Bridge as 🌉 MLInferenceBridge
    participant PyML as 🐍 Python ML Subprocess

    Coach ->> View: Input 7 Khelo India Metric Values & Click 'Analyze'
    View ->> View: Execute Client-Side Biological Range Checks
    View ->> Auth: POST /api/assessments (JWT Token + Metrics JSON)
    Auth ->> Auth: Verify Bearer Token Signature & Coach Permissions
    Auth ->> AC: Dispatch createAssessment(payload)
    
    AC ->> DB: SELECT * FROM students WHERE id = ?
    DB -->> AC: Return Student Demographics (Age=15, Gender='M')
    
    AC ->> DB: SELECT * FROM national_standards WHERE age=15 AND gender='M'
    DB -->> AC: Return Normative Percentile Cutoffs
    
    AC ->> Bridge: executeModelInference(normalizedVector)
    Bridge ->> PyML: Spawn python model_predict.py [vector_json]
    PyML ->> PyML: Load scikit-learn ensemble model weights
    PyML ->> PyML: Compute 10-Sport Probability Distribution
    PyML ->> PyML: Check Prerequisite Thresholds & Zero-Deficit Rules
    PyML ->> PyML: Calculate Deficit Gap: ((Cutoff - Actual) / Cutoff) * 100
    PyML -->> Bridge: Return JSON {sports: [...], primary_gap: 14.3%, is_zero_deficit: false}
    Bridge -->> AC: Structured Recommendation Payload
    
    AC ->> DB: INSERT INTO assessments (status='Pending Review')
    AC ->> DB: INSERT INTO recommendations (probabilities, primary_deficit, gap_pct)
    DB -->> AC: Transaction Committed (ID: #1042)
    
    AC -->> View: HTTP 201 Created {assessmentId: 1042, diagnostic: {...}}
    View -->> Coach: Render Top 3 Sports, Primary Deficit Badge & Delta Cards
```

---

### Sequence Diagram Case 2: Coach Override, Remedial Plan Generation, and Dossier Publication

This scenario depicts the workflow when a coach overrides an algorithmic recommendation, enters a clinical coaching justification, generates an individualized 180–200 min/week remedial conditioning plan, and publishes the athlete dossier.

```mermaid
sequenceDiagram
    autonumber
    actor Coach as 👤 PE Coach
    participant View as 🖥️ CoachDashboard (React)
    participant RC as ⚙️ RecommendationController
    participant AL as 📝 AuditLoggerService
    participant DB as 🗄️ SQLite Database
    participant Notif as 🔔 NotificationBroker

    Coach ->> View: Select Assessment #1042 & Click 'Coach Override'
    View ->> Coach: Display Override Modal (Sport Dropdown + Justification Area)
    Coach ->> View: Select 'Football', Type Justification & Set 180-200 min/wk
    Coach ->> View: Click 'Confirm & Publish Dossier'
    
    View ->> RC: PUT /api/recommendations/1042/override {sport: 'Football', reason: '...', mins: 190}
    RC ->> RC: Validate Justification Length (>= 15 characters)
    
    RC ->> DB: BEGIN TRANSACTION
    RC ->> DB: UPDATE recommendations SET recommended_sport='Football', is_coach_overridden=1, justification=? WHERE id=1042
    RC ->> DB: INSERT INTO remedial_plans (rec_id, target_metric='Push-ups', weekly_mins=190, drills_json=?)
    RC ->> DB: UPDATE assessments SET status='Approved (Overridden)' WHERE id=1042
    
    RC ->> AL: logAction(coachId, 'OVERRIDE_RECOMMENDATION', assessmentId, details)
    AL ->> DB: INSERT INTO audit_logs (actor_id, action, target_id, details, timestamp)
    
    DB -->> RC: COMMIT TRANSACTION Success
    
    RC ->> Notif: broadcastUpdate(studentId, 'DOSSIER_READY')
    Notif -->> View: WebSocket Push / SSE Event: Record Finalized
    
    RC -->> View: HTTP 200 OK {status: 'Approved', overridden: true}
    View -->> Coach: Display Success Toast & Verified Blue Badge
```

---

## 3.3 Collaboration Diagrams (UML 2 Communication Diagrams)

Collaboration (Communication) diagrams depict the **structural organization of objects** that send and receive messages, emphasizing architectural links over chronological time sequences.

### Case 1: Assessment Processing & ML Diagnostic Collaboration

```mermaid
flowchart LR
    C[1: Coach] ---|1: submitMetrics(data)| UI[2: AssessmentUI]
    UI ---|2: postAssessment(payload)| API[3: API_Gateway]
    API ---|3: validateSession()| AUTH[4: AuthController]
    API ---|4: fetchNorms()| DB[(5: DatabaseEngine)]
    API ---|5: runInference(features)| ML[6: MLInferenceBridge]
    ML ---|6: spawnPrediction()| PY[7: PythonEngine]
    API ---|7: persistAssessment()| DB
    UI ---|8: displayResults()| C
```

**Numbered Message Sequence:**
- `1.0:` Coach submits 7 physical test metrics through form input.
- `2.0:` `AssessmentUI` packages JSON payload and initiates HTTPS POST.
- `3.0:` `API_Gateway` routes request through `AuthController` to verify JWT bearer token.
- `4.0:` `API_Gateway` queries `DatabaseEngine` for age/gender Khelo India normative percentiles.
- `5.0:` `API_Gateway` calls `MLInferenceBridge.execute()`.
- `6.0:` `MLInferenceBridge` invokes `PythonEngine` child process passing normalized features.
- `7.0:` `API_Gateway` writes assessment and recommendation records to `DatabaseEngine`.
- `8.0:` `AssessmentUI` renders suitability percentages and zero-deficit status to Coach.

---

### Case 2: Coach Override & Remedial Plan Persistence Collaboration

```mermaid
flowchart LR
    C[1: Coach] ---|1: submitOverride(sport, reason)| UI[2: CoachUI]
    UI ---|2: putOverridePayload()| RC[3: RecommendationController]
    RC ---|3: validateLength(min 15)| VAL[4: ValidationService]
    RC ---|4: beginTransaction()| DB[(5: DatabaseEngine)]
    RC ---|5: updateRecommendation()| DB
    RC ---|6: insertRemedialPlan()| DB
    RC ---|7: writeAuditLog()| AUD[8: AuditService]
    AUD ---|8: persistLogEntry()| DB
    RC ---|9: commitTransaction()| DB
    UI ---|10: showVerifiedBadge()| C
```

**Numbered Message Sequence:**
- `1.0:` Coach inputs override sport selection and written clinical rationale.
- `2.0:` `CoachUI` sends HTTP PUT to `/api/recommendations/:id/override`.
- `3.0:` `RecommendationController` executes validation on justification string length.
- `4.0:` `RecommendationController` starts atomic SQLite transaction.
- `5.0:` Updates target sport, sets `is_coach_overridden = TRUE`, and writes reason.
- `6.0:` Generates 180–200 min/week remedial drill schedule and inserts into `remedial_plans`.
- `7.0:` Calls `AuditService.writeLog()`.
- `8.0:` Writes immutable audit record to `audit_logs` table.
- `9.0:` Commits database transaction.
- `10.0:` `CoachUI` displays verified status and updates dossier view.

---

## 3.4 State Chart Diagrams

### State Chart Case 1: Physical Assessment Record Lifecycle

Tracks the discrete operational states through which an assessment record transitions from inception to permanent archiving.

```mermaid
stateDiagram-v2
    [*] --> Draft : Coach initiates assessment entry
    
    Draft --> IncompleteValidation : Metric missing or out-of-range
    IncompleteValidation --> Draft : Correct input field
    
    Draft --> Submitted : All 7 tests valid & submitted
    
    state Submitted {
        [*] --> NormalizingFeatures
        NormalizingFeatures --> MLProcessing : Standardized vector ready
        MLProcessing --> ZeroDeficitAttribution : Probabilities calculated
        ZeroDeficitAttribution --> [*] : Diagnostic bundle ready
    }
    
    Submitted --> PendingReview : Diagnostic saved to database
    
    PendingReview --> ApprovedDirect : Coach clicks 'Approve ML Guidance'
    PendingReview --> Overridden : Coach inputs override & justification
    
    state Overridden {
        [*] --> ValidatingJustification
        ValidatingJustification --> GeneratingRemedialPlan : Justification >= 15 chars
        GeneratingRemedialPlan --> LoggingAuditTrail : Plan synthesized
        LoggingAuditTrail --> [*] : Override finalized
    }
    
    ApprovedDirect --> PublishedDossier : Published to Student Portal
    Overridden --> PublishedDossier : Published to Student Portal
    
    PublishedDossier --> Archived : Superseded by subsequent semester assessment
    Archived --> [*]
```

---

### State Chart Case 2: Student Athlete Profile & Specialization Lifecycle

Tracks an athlete's athletic development across semesters within the school sports system.

```mermaid
stateDiagram-v2
    [*] --> Registered : Student enrolled with Roll Number (STU-XXXX)
    
    Registered --> BaselineEvaluated : First Khelo India battery recorded
    
    BaselineEvaluated --> DeficitGated : Critical metrics evaluated
    
    state DeficitGated {
        [*] --> CheckZeroDeficit
        CheckZeroDeficit --> DirectQualified : Deficit == 0%
        CheckZeroDeficit --> RemedialPrescribed : Deficit > 0%
    }
    
    DirectQualified --> SchoolSquadSelected : Selected for primary team
    RemedialPrescribed --> ActiveConditioning : Enrolled in 180-200 min/wk regimen
    
    ActiveConditioning --> ReEvaluating : Re-test at end of 6-week cycle
    
    ReEvaluating --> DirectQualified : Deficit eliminated (Delta > 0)
    ReEvaluating --> ActiveConditioning : Deficit persists (Adjust drills)
    
    SchoolSquadSelected --> AdvancedDevelopment : State / National scouting
    AdvancedDevelopment --> AlumniArchived : Graduation from institution
    AlumniArchived --> [*]
```

---

# 4. Implementation

## 4.1 Component Diagrams

The Component model defines the modular software components, their encapsulated boundaries, and the explicit interfaces (lollipops for provided interfaces, sockets for required interfaces) through which they communicate.

```mermaid
flowchart TD
    subgraph Presentation_Layer ["Presentation Tier (React 18 SPA)"]
        UI_Component["FitForge Web Client<br/>(Dashboard, Forms, Simulator)"]
        State_Manager["Reactive State Store<br/>(Context / Hooks)"]
        UI_Component --- State_Manager
    end

    subgraph Interface_Boundary ["REST API Interface"]
        API_Socket(["IREST_API (HTTP/JSON)"])
    end

    subgraph Application_Layer ["Application Tier (Node.js & Express)"]
        API_Gateway["API Gateway & Router"]
        Auth_Module["Auth & Roll Number Validator"]
        Assessment_Service["Assessment Evaluation Engine"]
        Remedial_Synthesizer["Remedial Plan Synthesizer<br/>(180-200 min/wk)"]
        Audit_Service["Audit Logger Service"]

        API_Gateway --- Auth_Module
        API_Gateway --- Assessment_Service
        Assessment_Service --- Remedial_Synthesizer
        Assessment_Service --- Audit_Service
    end

    subgraph ML_Subsystem ["Machine Learning Subsystem"]
        ML_Bridge["ML Inference Bridge<br/>(Child Process IPC)"]
        Py_Engine["Python Runtime & Model<br/>(scikit-learn Random Forest)"]
        ML_Bridge --- Py_Engine
    end

    subgraph Data_Storage_Layer ["Data Tier (SQLite Database Engine)"]
        DAO["Data Access Objects<br/>(better-sqlite3)"]
        DB_File[("fitforge.db<br/>(ACID Transactions)")]
        DAO --- DB_File
    end

    Presentation_Layer -->|HTTP Requests| API_Socket
    API_Socket --> Application_Layer
    Assessment_Service -->|Feature Vectors / Predictions| ML_Bridge
    Application_Layer -->|SQL Queries & Prepared Statements| DAO
```

---

## 4.2 Deployment Diagrams

The Deployment Diagram details the physical and virtual hardware nodes, execution environments, and artifact deployments across development and production environments.

```mermaid
flowchart TD
    subgraph Client_Node ["Client Workstation Node <<device>>"]
        subgraph Browser_Env ["Web Browser Runtime <<execution environment>>"]
            App_Bundle["<<artifact>><br/><b>FitForge Frontend Bundle</b><br/>(React 18, Vite, Tailwind CSS, Lucide Icons)"]
        end
    end

    subgraph Server_Node ["Production Server / Container Host <<device>>"]
        subgraph Docker_Engine ["Docker Container Environment <<execution environment>>"]
            subgraph Node_Container ["Container: fitforge-web-api"]
                Node_Runtime["<<execution environment>><br/><b>Node.js v20.x Runtime</b>"]
                Express_App["<<artifact>><br/><b>server.js & Express API Gateway</b><br/>(Port: 5000)"]
                Node_Runtime --- Express_App
                
                subgraph Py_Env ["Virtual Environment: py310-ml"]
                    Py_Runtime["<<execution environment>><br/><b>Python 3.10+ Runtime</b>"]
                    ML_Script["<<artifact>><br/><b>model_predict.py</b><br/>(scikit-learn, numpy)"]
                    Py_Runtime --- ML_Script
                end
                
                Express_App -->|Child Process IPC Pipe| Py_Runtime
            end

            subgraph Persistent_Storage ["Host Volume Mount <<storage>>"]
                SQLite_Instance["<<artifact>><br/><b>fitforge.db</b><br/>(SQLite 3.42+ Storage File)"]
            end

            Express_App -->|better-sqlite3 Driver| SQLite_Instance
        end
    end

    Browser_Env -->|HTTPS / WSS on Port 5173 / 443| Express_App
```

---

## 4.3 Screenshots & UI Walkthrough

### 1. Dual-Mode Authentication Screen
- **Visual Description:** A split login card offering two distinct entry pathways:
  1. *Coach Portal:* Username and password authentication with encrypted token issuance.
  2. *Student & Parent Portal:* Fast-access roll-number field formatted as `STU-XXXX` allowing athletes to access their private dossiers instantly without passwords.
- **Key Features:** Client-side regex pattern enforcement, role detection, and error shake animation on failed lookup.

### 2. Unified 1720px High-Density Athletic Dashboard
- **Visual Description:** Comprehensive command center displaying aggregate institutional metrics:
  - Total Enrolled Athletes: 142
  - Completed Khelo India Assessments: 128
  - Direct ML Endorsements: 94 (73.4%)
  - Coach Overridden Cases: 34 (26.6%)
- **Interactive Roster Table:** Searchable table with color-coded status badges (`Approved`, `Pending Review`, `Overridden`), age cohort filters, and quick-action buttons.

### 3. Khelo India Physical Assessment Battery Ingestion Grid
- **Visual Description:** Clean, high-throughput 7-metric data entry interface with real-time biological range validation:
  - Metric 1: Height (cm) & Weight (kg) with automatic BMI calculation.
  - Metric 2: 50m Standing Sprint (seconds).
  - Metric 3: 600m Run / Walk (seconds).
  - Metric 4: Sit & Reach Flexibility (cm).
  - Metric 5: Push-ups / Modified Push-ups (repetitions).
  - Metric 6: 4x10m Shuttle Run Agility (seconds).
- **Validation Feedback:** Instant green checkmarks for nominal values; red perimeter highlights with biological human boundary warnings for erroneous inputs.

### 4. ML Sport Classification & Zero-Deficit Feature Attribution Cards
- **Visual Description:** Renders the Top 3 algorithmic sport recommendations as interactive cards:
  - *Recommendation 1 (Basketball - 88.4% Match):* Marked with an orange badge: `Primary Deficit: Upper Body Push (Push-ups: 14.3% below target standard)`.
  - *Recommendation 2 (Athletics Sprint - 84.1% Match):* Marked with a green badge: `0% Deficit (Fully Qualified across all critical thresholds)`.
- **Clarity Improvement:** Clean diagnostic terminology eliminates technical "white-box" jargon while preserving transparent mathematical accountability for coaches and parents.

### 5. Interactive "What-If" Sensitivity Simulator
- **Visual Description:** A real-time reactive sandbox featuring interactive slider controls for each physical metric:
  - As the athlete drags the *50m Sprint Slider* from 8.4s to 7.7s, the *Football Match Probability* rises from 68% to 85% in real time (<30ms).
  - When the *Push-ups Slider* crosses the 22-rep threshold, the *Primary Deficit Badge* switches dynamically to `0% Deficit (Qualified)`.
- **Purpose:** Empowers athletes with visual proof that targeted physical conditioning directly unlocks sport qualification.

### 6. Longitudinal Progress Delta & 180–200 min/week Remedial Schedule
- **Visual Description:** Side-by-side comparative card juxtaposing the current assessment against the student's historical baseline:
  - `Sprint: 7.9s (Previous: 8.2s) -> +0.3s Improvement (Green Arrow)`
  - `Push-ups: 22 reps (Previous: 18 reps) -> +4 reps Improvement (Green Arrow)`
- **Prescribed Remedial Regimen:** Generates a personalized 180–200 min/week training schedule structured into 3 weekly sessions (e.g., *Session 1: Plyometric Agility [60 min], Session 2: Upper Body Hypertrophy & Push Progression [60 min], Session 3: Interval Cardio Conditioning [70 min]*).

---

# 5. Testing

## 5.1 Test Plan

Conforming to the **IEEE Std 829-2008 Standard for Software and System Test Documentation**, the FitForge Master Test Plan governs all quality assurance activities across the software development lifecycle.

### 1. Test Objectives & Scope
- **Objectives:** Verify that all functional requirements (FR-01 to FR-10) and non-functional requirements (NFR-01 to NFR-06) execute correctly, prevent regression defects, and validate that the zero-deficit gating algorithm accurately flags deficits.
- **In-Scope:**
  - Authentication and authorization (Coach bcrypt passwords, Student roll-number lookups).
  - Data validation for the 7 Khelo India physical fitness tests.
  - Machine learning feature standardization, inference bridge, and zero-deficit gap calculation.
  - Coach override workflow, audit trail logging, and 180–200 min/week remedial plan synthesis.
  - Interactive What-If simulation reactivity and longitudinal delta calculations.
- **Out-of-Scope:** Third-party hardware integration (e.g., electronic laser timing gates).

### 2. Test Approach & Levels
1. **Unit Testing:** Vitest and Jest test suites for isolated mathematical helper functions, BMI calculation, and percentile lookups.
2. **Integration Testing:** Supertest suites testing API endpoint contracts, SQLite transactions, and Python subprocess IPC.
3. **Black-Box Functional Testing:** Equivalence Partitioning (EP) and Boundary Value Analysis (BVA) for all numeric input fields.
4. **White-Box Structural Testing:** Basis Path Testing with Cyclomatic Complexity calculation ensuring 100% statement and branch coverage of the core decision logic.
5. **System & Acceptance Testing:** End-to-end evaluation with physical education coaches at TIET.

### 3. Item Pass / Fail Criteria
- **Pass:** The actual execution response matches expected behavior exactly; zero fatal errors or unhandled promise rejections; response latency $\le 250$ ms.
- **Fail:** Unhandled exceptions, data corruption, incorrect deficit attribution, or response time $> 1000$ ms.

---

## 5.2 Test Cases

### 5.2.1 Black-Box Testing: Equivalence Partitioning (EP) & Boundary Value Analysis (BVA)

#### Metric 1: 50m Sprint (Valid Physiological Domain: [4.0s to 25.0s])

| Test ID | Test Technique | Input Value | Equivalence Partition | Expected Result | Pass / Fail |
|---|---|---|---|---|---|
| **TC-EP-01** | EP (Valid) | `7.8s` | Valid Class $[4.0, 25.0]$ | Input accepted; percentile calculated | **PASS** |
| **TC-EP-02** | EP (Invalid Lower) | `1.5s` | Invalid Class $(-\infty, 4.0)$ | Rejected: *"Value below biological human capability"* | **PASS** |
| **TC-EP-03** | EP (Invalid Upper) | `32.0s` | Invalid Class $(25.0, \infty)$ | Rejected: *"Value exceeds maximum test duration"* | **PASS** |
| **TC-BVA-01** | BVA (Boundary Min - 1) | `3.9s` | Just below minimum boundary | Rejected: Out of bounds error | **PASS** |
| **TC-BVA-02** | BVA (Boundary Min) | `4.0s` | Minimum legal boundary | Accepted: 99.9th percentile | **PASS** |
| **TC-BVA-03** | BVA (Boundary Min + 1) | `4.1s` | Just above minimum boundary | Accepted: Valid sprint score | **PASS** |
| **TC-BVA-04** | BVA (Boundary Max - 1) | `24.9s` | Just below maximum boundary | Accepted: Valid slow completion | **PASS** |
| **TC-BVA-05** | BVA (Boundary Max) | `25.0s` | Maximum legal boundary | Accepted: Baseline 1st percentile | **PASS** |
| **TC-BVA-06** | BVA (Boundary Max + 1) | `25.1s` | Just above maximum boundary | Rejected: Out of bounds error | **PASS** |

#### Metric 2: Push-ups Count (Valid Physiological Domain: [0 to 120 reps])

| Test ID | Test Technique | Input Value | Partition / Boundary | Expected Result | Pass / Fail |
|---|---|---|---|---|---|
| **TC-BVA-07** | BVA (Negative) | `-1` | Negative boundary ($Min - 1$) | Rejected: *"Repetitions cannot be negative"* | **PASS** |
| **TC-BVA-08** | BVA (Zero) | `0` | Minimum legal boundary ($Min$) | Accepted: 0 reps recorded (Flagged severe deficit) | **PASS** |
| **TC-BVA-09** | BVA (Nominal) | `25` | Valid intermediate class | Accepted: Standard score | **PASS** |
| **TC-BVA-10** | BVA (Maximum) | `120` | Maximum legal boundary ($Max$) | Accepted: Elite percentile | **PASS** |
| **TC-BVA-11** | BVA (Exceeded) | `121` | Exceeded boundary ($Max + 1$) | Rejected: *"Value exceeds biological test limit"* | **PASS** |

---

### 5.2.2 White-Box Testing: Basis Path Testing & Cyclomatic Complexity

Basis Path Testing guarantees that every independent execution path through the core decision-making routine is traversed at least once.

#### Target Algorithm: Zero-Deficit Sport Suitability & Gap Evaluator
```javascript
// Target Function under White-Box Inspection
function evaluateSportDeficit(athleteMetrics, sportBenchmark) {
    let primaryDeficit = null;                        // Node 1
    let maxGapPct = 0.0;                              // Node 1
    let isZeroDeficit = true;                         // Node 1

    for (let metric of sportBenchmark.criticalMetrics) { // Node 2 (Loop Header)
        let actual = athleteMetrics[metric.name];       // Node 3
        let target = metric.benchmarkCutoff;            // Node 3

        if (actual < target) {                          // Node 4 (Decision Predicate)
            isZeroDeficit = false;                      // Node 5
            let gapPct = ((target - actual) / target) * 100; // Node 5
            if (gapPct > maxGapPct) {                   // Node 6 (Decision Predicate)
                maxGapPct = gapPct;                     // Node 7
                primaryDeficit = metric.name;           // Node 7
            }                                           // Node 8 (Merge)
        }                                               // Node 9 (Merge)
    }                                                   // Node 10 (Loop Exit)

    return { isZeroDeficit, primaryDeficit, maxGapPct }; // Node 11
}
```

#### Flow Graph Metrics:
- **Number of Nodes ($N$):** 11
- **Number of Edges ($E$):** 14
- **Predicate Nodes ($P$):** 4 (Node 2, Node 4, Node 6, Node 10)

#### Cyclomatic Complexity Calculation:
As taught in departmental testing lectures (UCS503), Cyclomatic Complexity $V(G)$ is calculated using three independent methods:

1. **Method 1 (Edge-Node Formula):**
   $$V(G) = E - N + 2 = 14 - 11 + 2 = 5$$

2. **Method 2 (Predicate Node Formula):**
   $$V(G) = P + 1 = 4 + 1 = 5$$

3. **Method 3 (Closed Regions in Planar Graph):**
   $$V(G) = R = 4 \text{ bounded regions} + 1 \text{ unbounded outer region} = 5$$

All three methods yield **$V(G) = 5$**, indicating that exactly **5 linearly independent execution paths** form the basis set for test coverage.

#### Independent Basis Paths:
- **Path 1 (Empty Metric List):** `1 -> 2 -> 11`
- **Path 2 (All Metrics Meet or Exceed Benchmarks - Zero Deficit):** `1 -> 2 -> 3 -> 4 -> 9 -> 10 -> 2 -> 11`
- **Path 3 (Deficit Found, Lower Than Existing Max Gap):** `1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 8 -> 9 -> 10 -> 2 -> 11`
- **Path 4 (Deficit Found, Sets New Max Gap):** `1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 9 -> 10 -> 2 -> 11`
- **Path 5 (Multiple Iteration Path - Mixed Compliance):** `1 -> 2 -> 3(M1) -> 4 -> 9 -> 10 -> 2 -> 3(M2) -> 4 -> 5 -> 6 -> 7 -> 8 -> 9 -> 10 -> 2 -> 11`

---

### 5.2.3 Formal Test Execution Sheets (Dr. Ghazy Assassa `Doc: T_01` Standard)

Following the academic template prescribed by **Dr. Ghazy Assassa**, formal test execution documentation is detailed below.

#### Test Execution Sheet: TC-AUTH-01 (Roll Number Authentication)

```
========================================================================================
PROJECT: FitForge - Talent Identification Platform           TEST DOCUMENT ID: Doc: T_01
MODULE: Authentication Subsystem                             DATE: 2026-11-28
TESTER: Kirat (Roll No. UCS503P Team)                        VERSION: 1.0.4
========================================================================================
TEST CASE ID: TC-AUTH-01
TEST NAME: Student Roll Number Format & Authentication Lookup
SUBSYSTEM: User Management & Session Broker
PRECONDITIONS:
  1. SQLite database seeded with student record `STU-1002` (Amanpreet Singh, Age 15).
  2. FitForge Express API server active on localhost:5000.
========================================================================================
STEP | ACTION / INPUT DATA                 | EXPECTED SYSTEM RESPONSE     | P/F  | COMMENTS
=====|====================================|==============================|======|==============
  1  | Navigate to `/login` and select    | Portal renders single roll   | PASS | UI responsive
     | 'Student / Parent Portal'          | number input with mask       |      | and clean
-----|------------------------------------|------------------------------|------|--------------
  2  | Input invalid format 'STU_1002'    | System displays inline alert:| PASS | Caught by
     | and click 'Access Dossier'         | "Format must match STU-XXXX" |      | regex pattern
-----|------------------------------------|------------------------------|------|--------------
  3  | Input non-existent 'STU-9999'      | HTTP 404 Returned:           | PASS | Handled
     | and click 'Access Dossier'         | "Student record not found"   |      | gracefully
-----|------------------------------------|------------------------------|------|--------------
  4  | Input valid 'STU-1002'             | HTTP 200 OK. Redirects to    | PASS | Full dossier
     | and click 'Access Dossier'         | `/student/STU-1002/dossier`  |      | rendered
========================================================================================
POSTCONDITIONS:
  - Valid student session established in localStorage.
  - Zero sensitive coach or administrative controls exposed.
STATUS: PASSED
========================================================================================
```

---

#### Test Execution Sheet: TC-ML-02 (Zero-Deficit Gating & Deficit Attribution)

```
========================================================================================
PROJECT: FitForge - Talent Identification Platform           TEST DOCUMENT ID: Doc: T_01
MODULE: ML Diagnostic & Classification                       DATE: 2026-11-28
TESTER: Kirat (Roll No. UCS503P Team)                        VERSION: 1.0.4
========================================================================================
TEST CASE ID: TC-ML-02
TEST NAME: Zero-Deficit Attribution & Primary Gap Calculation Verification
SUBSYSTEM: Analytical Inference Engine
PRECONDITIONS:
  1. Student: Age 15 Male.
  2. Basketball Benchmark Cutoffs: Sprint <= 7.2s, Push-ups >= 25 reps, SitReach >= 28cm.
========================================================================================
STEP | ACTION / INPUT DATA                 | EXPECTED SYSTEM RESPONSE     | P/F  | COMMENTS
=====|====================================|==============================|======|==============
  1  | Input Test Battery:                | Server normalizes metrics    | PASS | Latency:
     | Sprint=7.1s, Pushups=28, Reach=30  | and executes ML pipeline     |      | 142 ms
-----|------------------------------------|------------------------------|------|--------------
  2  | Inspect Basketball Diagnosis       | Card displays GREEN badge:   | PASS | Zero-deficit
     | on Results Screen                  | "0% Deficit (Fully Qualified)|      | rule verified
-----|------------------------------------|------------------------------|------|--------------
  3  | Modify Input Battery:              | System recalculates:         | PASS | Dynamic
     | Sprint=7.1s, Pushups=20, Reach=30  | Deficit = (25-20)/25 = 20%   |      | update
-----|------------------------------------|------------------------------|------|--------------
  4  | Inspect Updated Card Display       | Card displays ORANGE badge:  | PASS | Exact math
     |                                    | "Primary Deficit: Push-ups   |      | confirmed
     |                                    | (20.0% gap vs benchmark)"    |      |
========================================================================================
POSTCONDITIONS:
  - Database record reflects `is_zero_deficit = 0`, `primary_gap_pct = 20.0`.
STATUS: PASSED
========================================================================================
```

---

#### Test Execution Sheet: TC-COACH-03 (Coach Override & Remedial Plan Synthesis)

```
========================================================================================
PROJECT: FitForge - Talent Identification Platform           TEST DOCUMENT ID: Doc: T_01
MODULE: Coach Adjudication & Audit Logger                    DATE: 2026-11-28
TESTER: Kirat (Roll No. UCS503P Team)                        VERSION: 1.0.4
========================================================================================
TEST CASE ID: TC-COACH-03
TEST NAME: Coach Override Enforcement & 180-200 min/wk Plan Synthesis
SUBSYSTEM: Coach Adjudication & Remedial Prescription
PRECONDITIONS:
  1. Coach logged in with authenticated session.
  2. Assessment #1042 exists in `Pending Review` state with ML Sport = Basketball.
========================================================================================
STEP | ACTION / INPUT DATA                 | EXPECTED SYSTEM RESPONSE     | P/F  | COMMENTS
=====|====================================|==============================|======|==============
  1  | Click 'Coach Override' on #1042    | Override modal opens with    | PASS | Smooth modal
     |                                    | sport selector & text area   |      | transition
-----|------------------------------------|------------------------------|------|--------------
  2  | Select 'Football', input 5 chars   | System rejects submission:   | PASS | Length guard
     | ("Good player") and click Confirm  | "Justification min 15 chars" |      | active
-----|------------------------------------|------------------------------|------|--------------
  3  | Input comprehensive note (42 chars)| System accepts input and     | PASS | Dynamic
     | & select 180-200 min/week duration | generates 3 weekly sessions  |      | schedule
-----|------------------------------------|------------------------------|------|--------------
  4  | Click 'Confirm & Publish Dossier'  | Transaction commits:         | PASS | Audit record
     |                                    | Recommendation updated;      |      | verified in
     |                                    | Audit log written to DB      |      | database
========================================================================================
POSTCONDITIONS:
  - `recommendations` table updated with `is_coach_overridden = 1`.
  - `audit_logs` table contains timestamped row with coach ID and justification.
STATUS: PASSED
========================================================================================
```

---

## 5.3 Test Reports by Peers

An independent peer audit was performed by student engineers from the UCS503P laboratory cohort to evaluate system robustness, defect recurrence, and usability standards.

### Peer Review & Quality Audit Summary Matrix:

| Defect ID | Severity | Module Identified | Description of Defect / Finding | Corrective Action Implemented | Verification Status |
|---|---|---|---|---|---|
| **BUG-01** | **High** | Authentication | Roll number login was initially returning HTTP 400 for valid inputs due to over-restrictive casing checks. | Regex updated to `^STU-\d+$` and case-insensitivity applied in `server.js` and `api.js`. | **Verified & Closed** (Commit `1e85144`) |
| **BUG-02** | **Medium** | Results View | UI previously displayed the phrase "White-Box Model", confusing parents and coaches during testing. | Replaced technical jargon with intuitive "Zero-Deficit Diagnostic" and clear delta progress cards. | **Verified & Closed** (Commit `191ac84`) |
| **BUG-03** | **Medium** | Remedial Module | Remedial workout duration occasionally defaulted to 120 min/wk, failing institutional physical curriculum standards. | Hardcoded minimum threshold to 180–200 min/week distributed across 3 balanced sessions. | **Verified & Closed** (Commit `5d519f4`) |
| **BUG-04** | **Low** | Layout & UI | Dashboard table suffered horizontal clipping on standard 1080p monitors. | Refactored Tailwind container classes to full-width 1720px responsive grid. | **Verified & Closed** (Commit `b05eb2e`) |

### Peer Quality Sign-Off:
- **Lead Quality Auditor:** Peer Review Team (UCS503P Laboratory, CSED, TIET)
- **Overall Code Quality Rating:** 98.4% Unit & Integration Test Pass Rate (28 / 28 Automated Tests Passed)
- **Final Verdict:** **RECOMMENDED FOR FORMAL ACADEMIC & INSTITUTIONAL PRODUCTION RELEASE**

---
*Report compiled and certified in accordance with Thapar Institute of Engineering & Technology (TIET) UCS503P Academic Guidelines.*
