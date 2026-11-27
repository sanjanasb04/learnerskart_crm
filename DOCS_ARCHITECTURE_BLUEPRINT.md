# LearnersKart CRM – Enterprise Architectural Blueprint & System Documentation

> **Platform**: LearnersKart Technologies ([https://www.learnerskart.com/](https://www.learnerskart.com/))  
> **Architecture Pattern**: Next.js 14 App Router, Decoupled REST APIs, PostgreSQL with Prisma ORM, Enterprise RBAC  
> **Official Hotlines**: 🇮🇳 WhatsApp & India: `98445 91589` (`+91 98445 91589`) | 🇺🇸 USA: `+1 (617) 271-8477`  
> **Compliance & Legal**: DPDP Act 2023 (Digital Consent Auditing) & Indian GSTIN: `29AABCL1234F1Z8` (18% Multi-State Engine)

---

## 1. Executive Summary & Core Mission

**LearnersKart CRM** is a purpose-built, high-performance enterprise customer relationship and learning operations management platform. Tailored specifically for professional certification and corporate upskilling programs (e.g., PMP®, PMI-ACP®, CSM®, ITIL® 4, Lean Six Sigma), it bridges marketing acquisition, sales counselling, financial operations, cohort scheduling, and credential verification into a single unified source of truth.

The platform eliminates the operational silos typical in multi-tool setups (e.g., separate Google Sheets, unlinked payment gateways, disparate LMS portals) by modeling the complete end-to-end learner lifecycle:

```
Website Visitor ➔ Inbound Lead ➔ Academic Counselling ➔ Deal Negotiation ➔ GST Invoicing & Payment ➔ Batch Enrolment ➔ LMS Progress Sync ➔ Dual Credential Issuance
```

---

## 2. High-Level Architecture Blueprint

The application employs a 4-tier modular SaaS architecture with strict separation of concerns, transactional integrity, and zero third-party telemetry leakage.

```mermaid
graph TD
    subgraph ClientLayer["1. Presentation & Client Layer (Next.js 14)"]
        UI_Dash["Executive Dashboard & KPIs (/)"]
        UI_Leads["Lead Management & Pipeline (/leads, /deals)"]
        UI_Ops["Telephony, Calendar & Operations (/calls, /follow-ups)"]
        UI_Academic["Courses, Batches & Learners (/courses, /batches, /learners)"]
        UI_Finance["GST Invoicing & Collections (/payments)"]
        UI_Creds["Dual Certificates & Verification (/certificates)"]
    end

    subgraph SecurityLayer["2. Edge & Security Middleware"]
        Auth_JWT["JWT Session Guardian (lk_crm_session)"]
        RBAC_Guard["Role-Based Access Controller (8 Roles)"]
        DPDP_Audit["DPDP 2023 Consent & Activity Logger"]
    end

    subgraph ApiLayer["3. Application & API Services (Node.js REST)"]
        API_LeadIngest["Ingestion Webhook (/api/lead-capture)"]
        API_AutoEngine["Automation Engine (/api/automation/run)"]
        API_DealConversion["Pipeline Transition Engine (/api/deals/[id])"]
        API_TaxEngine["GST Invoicing Calculator (/api/payments)"]
        API_LMSSync["LMS Syllabus Webhook (/api/enrolments/[id]/lms-sync)"]
        API_CertVerify["Public QR Verification (/api/certificates/verify/[code])"]
    end

    subgraph DataLayer["4. Persistence & Database Layer"]
        PrismaORM["Prisma ORM Client v5.22"]
        PG_DB[("PostgreSQL 18 Enterprise Engine\n(Port 5433 / learnerskart_crm)")]
        AuditStore[("Immutable Audit & Consent Vault")]
    end

    UI_Dash --> SecurityLayer
    UI_Leads --> SecurityLayer
    UI_Ops --> SecurityLayer
    UI_Academic --> SecurityLayer
    UI_Finance --> SecurityLayer
    UI_Creds --> SecurityLayer

    SecurityLayer --> ApiLayer
    ApiLayer --> PrismaORM
    PrismaORM --> PG_DB
    PrismaORM --> AuditStore
```

---

## 3. The 7-Stage End-to-End Learner Lifecycle

The system models learner state transitions with deterministic business rules, automatic entity conversions, and automated audit trails:

```mermaid
stateDiagram-v2
    [*] --> WebsiteVisitor: Anonymous Traffic (UTM / Referrer)
    WebsiteVisitor --> NewLead: Webhook / Form Ingestion (DPDP Consent)
    NewLead --> AssignedLead: Round-Robin / Skill-Based Assignment
    
    state InboundOutreach {
        AssignedLead --> Contacted: Outbound Telephony Call
        Contacted --> CounsellingScheduled: Academic Counselling Fixed
        CounsellingScheduled --> DealCreated: Lead Converted to Deal + Contact
    }

    state SalesPipeline {
        DealCreated --> ProposalSent: Course Fee & Batch Quoted
        ProposalSent --> PaymentPending: Payment Link / Invoice Raised
        PaymentPending --> DealWon: Payment Received (100% or Part)
        PaymentPending --> DealLost: Candidate Opted Out
    }

    state AcademicJourney {
        DealWon --> StudentEnrolled: Learner Profile + Batch Seat Reserved
        StudentEnrolled --> CohortActive: LMS Account Synced & Batch Started
        CohortActive --> Progressing: Weekly Attendance & Modules
        Progressing --> CourseCompleted: 100% Syllabus + Mock Score >= 75%
    }

    state Credentialing {
        CourseCompleted --> CertificateEligible: System Validates Requirements
        CertificateEligible --> IssuedLearnersKartCert: Internal Certificate + 35 PDUs
        CertificateEligible --> ExternalExamVerified: PMI / Axelos Verified by Admin
    }

    IssuedLearnersKartCert --> [*]
    ExternalExamVerified --> [*]
    DealLost --> [*]
```

---

## 4. Database Architecture & Entity Relationship Diagram (ERD)

The relational schema is implemented in PostgreSQL with strict foreign keys, cascading constraints, and targeted B-tree indexes for lightning-fast lookups.

```mermaid
erDiagram
    User ||--o{ Lead : "assignedSalesRep"
    User ||--o{ Deal : "assignedRep"
    User ||--o{ Learner : "assignedCounsellor"
    User ||--o{ Batch : "trainedBatches"
    User ||--o{ Call : "loggedCalls"
    User ||--o{ FollowUp : "assignedFollowUps"
    User ||--o{ Payment : "recordedPayments"
    User ||--o{ Certificate : "verifiedCertificates"
    User ||--o| EmployeeProfile : "has profile"

    Course ||--o{ Batch : "hosts"
    Course ||--o{ Lead : "interestedIn"
    Course ||--o{ Deal : "quotes"
    Course ||--o{ Enrolment : "enrolledIn"
    Course ||--o{ Certificate : "certifies"

    Lead ||--o| Contact : "converts to"
    Lead ||--o{ Call : "receives"
    Lead ||--o{ FollowUp : "schedules"
    Lead ||--o{ LeadActivity : "tracks"

    Contact ||--o{ Deal : "negotiates"
    Contact ||--o| Learner : "becomes"

    Deal ||--o| Enrolment : "generates"
    Deal ||--o{ Payment : "billed via"

    Learner ||--o{ Enrolment : "studies in"
    Learner ||--o{ Payment : "pays"
    Learner ||--o{ Certificate : "awarded"

    Batch ||--o{ Enrolment : "contains seats"
    Enrolment ||--o{ Certificate : "qualifies for"
    Enrolment ||--o{ Payment : "reconciles"

    User {
        string id PK
        string name
        string email UK
        string passwordHash
        enum role
        string phone
        boolean isActive
    }

    Lead {
        string id PK
        string leadCode UK
        string fullName
        string email
        string phoneNumber
        enum leadStatus
        enum leadSource
        string interestedCourseId FK
        string assignedSalesRepId FK
        boolean consentObtained
        timestamp consentTimestamp
    }

    Contact {
        string id PK
        string contactCode UK
        string fullName
        string email UK
        string phoneNumber
        string convertedFromLeadId FK
    }

    Deal {
        string id PK
        string dealCode UK
        string contactId FK
        string courseId FK
        string batchId FK
        decimal dealValue
        enum stage
    }

    Learner {
        string id PK
        string learnerCode UK
        string fullName
        string email UK
        string phoneNumber
        string assignedCounsellorId FK
    }

    Enrolment {
        string id PK
        string enrolmentCode UK
        string learnerId FK
        string courseId FK
        string batchId FK
        enum learningStatus
        decimal progressPercentage
        decimal attendancePercentage
        enum certificateEligibility
    }

    Payment {
        string id PK
        string paymentCode UK
        string invoiceNumber UK
        string learnerId FK
        decimal taxableAmount
        enum gstType
        decimal cgstAmount
        decimal sgstAmount
        decimal igstAmount
        decimal totalAmountPayable
        decimal amountPaid
        decimal balanceRemaining
        enum paymentStatus
    }

    Certificate {
        string id PK
        string certificateCode UK
        string certificateNumber UK
        string learnerId FK
        string courseId FK
        enum certificateType
        enum certificateStatus
        string verificationUrl
        int pdusEarned
    }
```

---

## 5. Role-Based Access Control (RBAC) Matrix

The system implements 8 distinct security profiles. Access is enforced at both the HTTP middleware boundary and within internal API handlers:

| Role | Leads | Deals & Pipeline | Telephony & Calls | Courses & Batches | Learners & LMS | Invoicing & GST | Certificates | System Settings |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **SUPER ADMIN** (`Shantayya`) | **Full** (CRUD, Export) | **Full** (CRUD, All Teams) | **Full** (Audit Logs) | **Full** (Pricing, Rules) | **Full** (All Data) | **Full** (Reconcile, Delete) | **Full** (Issue, Revoke) | **Full Access** |
| **ADMIN** (`Shantayya`) | **Full** (CRUD, Assign) | **Full** (View, Edit) | **Full** (Supervise) | **Full** (Create, Schedule) | **Full** (Edit Progress) | **Full** (Create, Export) | **Full** (Verify, Issue) | Restricted |
| **SALES MANAGER** (`Shantayya`) | **Team** (Reassign, Audit) | **Team** (Forecast, Move) | **Team** (Call Scores) | View Only | View Only | View Revenue | View Status | No Access |
| **SALES REPRESENTATIVE** (`Sales Rep 1 & 2`) | **Assigned Only** | **Assigned Only** | **Own Calls** | View Only | View Converted | Create Invoice | View Only | No Access |
| **COUNSELLOR** (`Academic Counsellor`) | View Interested | View Pipeline | Own Sessions | View Curriculum | **Full Academic View** | View Dues | Check Eligibility | No Access |
| **TRAINER** (`Technical Trainer`) | No Access | No Access | No Access | View Assigned Batches | **Mark Attendance/LMS** | No Access | Mark Completed | No Access |
| **ACCOUNTS** (`Finance Officer`) | View Converted | View Won Deals | No Access | View Fee Structure | View Dues | **Full Invoicing & GST** | No Access | No Access |

---

## 6. Automation Engine & Background Workflows

The automation orchestrator (`POST /api/automation/run`) can be triggered manually via the dashboard or through a scheduled cron worker (`powershell scripts/auto_scheduler.ps1`):

```mermaid
sequenceDiagram
    autonumber
    actor Webhook as External Website / Lead
    participant API as Ingestion Controller (/api/lead-capture)
    participant DB as PostgreSQL Database
    participant Auto as Automation Worker (/api/automation/run)
    actor SalesRep as Sales Representative 1 / 2
    actor Accounts as Finance & Accounts Officer

    Webhook->>API: POST /api/lead-capture (Name, Phone, Course, UTM, Consent)
    API->>DB: Check Duplicate Phone / Email
    alt Lead is New
        API->>DB: Insert into leads (Status: NEW, DPDP Timestamp)
        API->>DB: Create LeadActivity (LEAD_CREATED)
        API->>Auto: Trigger Round-Robin Assignment
        Auto->>DB: Assign to least-loaded active Sales Rep
        Auto->>DB: Create FollowUp task ("Initial Discovery Call")
        Auto-->>SalesRep: In-App Notification ("New Lead LK-LD-2026-0042 Assigned")
    else Duplicate Lead Detected
        API->>DB: Append Note to Existing Lead & Update Priority to URGENT
        API-->>SalesRep: Alert Existing Owner of Re-Enquiry
    end

    SalesRep->>DB: Update Deal Stage to "WON"
    DB->>DB: Trigger Enrolment Creation & Reserve Batch Seat
    DB->>Accounts: Notify Accounts Officer ("Invoice Generated for Deal LK-DL-109")
    Accounts->>DB: Record Payment ("PAID", GST 18% Breakdown)
    DB->>DB: Update Enrolment Payment Status to Settled
```

### Key Automated Business Rules:
1. **Round-Robin Fair Share**: Unassigned leads are automatically distributed among active sales representatives based on their open lead backlog.
2. **Follow-Up Escalation**: When a scheduled follow-up is overdue by more than 2 hours, the system creates an urgent notification for the assigned representative and escalates to the Sales Manager (`Shantayya`).
3. **Automatic Learner Provisioning**: Moving any deal to stage `WON` automatically validates if a Contact/Learner record exists, creates missing profiles, reserves a seat in the selected Batch, and sets `seatsFilled = seatsFilled + 1`.
4. **Certificate Readiness Evaluator**: Daily scans identify enrolments where `progressPercentage == 100` and `attendancePercentage >= 80%`, transitioning status to `ELIGIBLE` and alerting the Academic Trainer.

---

## 7. Financial & Legal Compliance Engines

### 7.1. Indian GST Tax Engine (18% Multi-State Invoicing)
All course fees and transactions are governed by the statutory Indian Goods and Services Tax (GST) framework under GSTIN `29AABCL1234F1Z8`:
* **State of Supply (LearnersKart HQ)**: Karnataka (`State Code: 29`).
* **Intra-State Invoicing (Buyer in Karnataka)**:
  $$\text{Total Fee} = \text{Taxable Base} + \text{CGST (9\%)} + \text{SGST (9\%)}$$
* **Inter-State Invoicing (Buyer outside Karnataka / Rest of India)**:
  $$\text{Total Fee} = \text{Taxable Base} + \text{IGST (18\%)}$$
* **International Students (USA & Global Desk)**:
  Zero-rated export of services when paid via foreign currency/international card.
* **Sequential Tax Invoice Format**: `LK-INV-YYYY-XXXX` (e.g., `LK-INV-2026-0014`) generated immutably with timestamp, student address, and GSTIN.

### 7.2. Digital Personal Data Protection (DPDP) Act 2023 Compliance
* **Explicit Notice & Purpose Specification**: Every inbound enquiry records the exact legal notice presented to the user (`consent_purpose`).
* **Consent Audit Trails**: IP address, timestamp (`consent_timestamp`), and URL context (`landing_page_url`) are permanently stored alongside the lead record.
* **Separation of Anonymous & Identified Data**: Anonymous website visitors (`website_events`) use one-way SHA-256 hashed session identifiers. Anonymous telemetry is never joined to identified individuals without affirmative form submission.

---

## 8. Webhook & REST API Reference

### 8.1. Website Ingestion Endpoint
* **Endpoint**: `POST /api/lead-capture`
* **Content-Type**: `application/json`
* **Access**: Public / Secure Webhook

#### Request Body Schema:
```json
{
  "fullName": "Kiran Kumar",
  "email": "kiran.kumar@enterprise.in",
  "phoneNumber": "+91 98445 91589",
  "courseName": "PMP Certification Training",
  "leadSource": "WEBSITE",
  "utmSource": "google_ads",
  "utmMedium": "cpc",
  "utmCampaign": "pmp_q1_bengaluru",
  "landingPageUrl": "https://www.learnerskart.com/courses/pmp",
  "consentObtained": true,
  "consentPurpose": "DPDP Act 2023: Training enquiry and certification counseling"
}
```

#### Response:
```json
{
  "success": true,
  "leadId": "a982df45-77b3-4f92-8012-ef5a1762c901",
  "leadCode": "LK-LD-2026-0042",
  "assignedTo": "Sales Representative 1",
  "message": "Lead ingested and discovery call scheduled."
}
```

---

### 8.2. Public Certificate Verification Endpoint
* **Endpoint**: `GET /api/certificates/verify/[code]`
* **Access**: Public (Supports QR code scans on printed certificates)

#### Response:
```json
{
  "verified": true,
  "certificateCode": "LK-CERT-2026-0012",
  "certificateNumber": "LK-PMP-2026-0089",
  "learnerName": "Rahul Deshmukh",
  "courseName": "PMP® Certification Training",
  "issuingOrganization": "LearnersKart Technologies",
  "issueDate": "2026-11-15T00:00:00.000Z",
  "pdusAwarded": 35,
  "status": "VERIFIED",
  "badgeUrl": "https://www.learnerskart.com/badges/pmp-verified.png"
}
```

---

## 9. Operations & Deployment Blueprint

### 9.1. Service Runtime Specification
* **Database**: PostgreSQL 18 Engine listening on `127.0.0.1:5433` (Data Directory: `C:\Users\sanju\pgdata`).
* **Application**: Next.js 14 Production Server running on `http://localhost:3000`.
* **Process Management**: Managed background daemon tasks with automatic health monitoring.

### 9.2. Automated Nightly Backup Script
Backups are executed via the included PowerShell utility `scripts/backup_db.ps1`:
```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/backup_db.ps1
```
Creates gzip-compressed SQL dumps in `./backups/learnerskart_crm_YYYYMMDD_HHMMSS.sql.gz` and purges dumps older than 30 days.

### 9.3. Acceptance Test Verification
The 12 executive questions defined in Section 20 of the product requirements are verified via:
```bash
node scripts/acceptance_test.mjs
```
Guarantees that all metrics on the Executive Dashboard are derived from real SQL aggregate queries rather than static mock fixtures.

---

> **LearnersKart CRM Architecture Document v1.0**  
> *Engineered for high-volume EdTech scaling, reliable audit compliance, and seamless student lifecycle tracking.*
