# LearnersKart CRM – Enterprise Education CRM

Production-ready, full-stack enterprise CRM application tailored for **[LearnersKart](https://www.learnerskart.com/)**, inspired by Zoho CRM, HubSpot, and LeadSquared.

Built to orchestrate the entire learner lifecycle:
**Website Visitor → Lead → Enquiry → Counselling → Follow-up → Payment & Invoicing → Enrolment → Cohort Learning → Course Completion → Dual Certificate Issuance.**

---

## 1. System Architecture & Tech Stack

- **Frontend & Fullstack Core**: Next.js 14 App Router (React 18, TypeScript, Tailwind CSS).
- **Design System**: Zoho CRM Enterprise Theme (Dark Navy `#0f172a` collapsible sidebar, crisp light surfaces `#f8fafc`, action blue `#2563eb`, emerald `#10b981` indicators, compact KPI cards).
- **Database & ORM**: PostgreSQL with Prisma ORM.
- **Authentication & Security**: HTTP-Only signed JWT cookies (`lk_crm_session`), bcrypt password hashing, Role-Based Access Control (RBAC).
- **Localization & Compliance**: Indian Rupee (`₹`, lakhs/crores formatting), IST timezone, GST Invoicing (18% inclusive: CGST 9% + SGST 9% for Karnataka vs IGST 18% interstate), and Digital Personal Data Protection (DPDP) Act 2023 consent tracking.

---

## 2. Default Test Credentials (7 Staff Roles)

The application includes a convenient one-click demo role switcher on `/login` and supports direct login with password `Password@123`:

| Role | Name | Email | Password | Primary Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | Shantayya | `superadmin@learnerskart.com` | `Password@123` | Full system access, all business records, settings |
| **Admin** | Shantayya | `admin@learnerskart.com` | `Password@123` | Manage leads, courses, batches, employees, payments |
| **Sales Manager** | Shantayya | `manager@learnerskart.com` | `Password@123` | Pipeline oversight, team assignments, revenue reports |
| **Sales Representative** | Sales Representative 1 | `rep1@learnerskart.com` | `Password@123` | Assigned leads, calls, deals, follow-up calendar |
| **Sales Representative** | Sales Representative 2 | `rep2@learnerskart.com` | `Password@123` | Inbound lead management, outbound qualification |
| **Academic Counsellor** | Academic Counsellor | `counsellor@learnerskart.com` | `Password@123` | Academic counselling, learner onboarding |
| **Technical Trainer** | Technical Trainer | `trainer@learnerskart.com` | `Password@123` | Batch schedule, learner progress, attendance |
| **Finance & Accounts** | Finance & Accounts Officer | `accounts@learnerskart.com` | `Password@123` | Invoicing, payments reconciliation, GST reports |

---

## 3. Official Contact & Domain Configuration

- **Official Website & Site Tracking Domain**: [https://www.learnerskart.com/](https://www.learnerskart.com/)
- **WhatsApp & India Contact**: `98445 91589` / `+91 98445 91589`
- **USA Contact**: `+1 (617) 271-8477`
- **Head Office**: LearnersKart Technologies Pvt Ltd, 4th Block, Koramangala, Bengaluru, Karnataka 560034
- **GSTIN**: `29AABCL1234F1Z8`

---

## 3. Core Modules & End-to-End Capabilities

1. **Executive Management Dashboard (`/`)**:
   - **12 Mandatory KPI Cards**: Website Visitors, Total Leads, New Enquiries, Calls Completed, Follow-ups Due, Interested Learners, Enrolled Learners, Total Revenue (INR), Pending Dues (INR), Active Learners, Course Completions, Certificates Issued.
   - **Section A: Lead Conversion Funnel**: Visitors → Enquiries → Contacted → Interested → Payment → Enrolled.
   - **Section B: Revenue Analytics**: Collected revenue by course, payment trends, GST breakdown.
   - **Section C: Lead Acquisition Analytics**: Distribution by source (Website, Google Ads, LinkedIn, etc.) and top geographical learner hubs.
   - **Section D: Sales Team Performance**: Scorecard showing calls logged, leads assigned, follow-ups completed, and conversion rate per employee.
   - **Section E: Cohort Progression**: Active syllabus milestones, completion rates, and credential issuance.
   - **Automation Engine**: One-click execution of round-robin assignments and overdue alerts.

2. **Lead Management (`/leads`)**:
   - Automatic Lead Code generation (`LK-LD-YYYY-XXXX`).
   - Duplicate prevention on email and phone numbers.
   - Bulk CSV Import & Streaming CSV Export.
   - Automatic Lead Qualification & One-Click Conversion into Contact + Sales Deal.
   - Complete audit trail and DPDP Act 2023 digital consent timestamping.

3. **Sales Pipeline & Deals (`/deals`)**:
   - Interactive Kanban stages: *Qualified → Contacted → Counselling Scheduled → Proposal Sent → Payment Pending → Closed Won / Closed Lost*.
   - Automated Workflow: Marking Deal as `WON` automatically creates or updates the Learner, provisions an Enrolment linked to a Batch, and generates an invoice.

4. **Telephony & Call Tracking (`/calls`)**:
   - Call logging with outcomes (`CONNECTED`, `BUSY`, `CALL_BACK_REQUESTED`, `NOT_ANSWERED`, `INTERESTED`).
   - Discussion notes, duration tracking, and automatic follow-up scheduling.

5. **Follow-ups Management (`/follow-ups`)**:
   - Dedicated views for *Today's Follow-ups*, *Overdue Follow-ups*, and *Upcoming Tasks*.
   - Priority indicators and completion checkboxes.

6. **Courses & Cohorts (`/courses`, `/batches`)**:
   - Course catalog (PMP, CAPM, CSM, ITIL 4, Lean Six Sigma Green Belt).
   - Batch scheduling, trainer assignment, and seat capacity limits (`seatsFilled / seatCapacity`).

7. **360° Learner Profiles (`/learners`)**:
   - Complete learner database with academic progress, attendance %, mock exam scores, and payment status.

8. **GST Invoicing & Payments (`/payments`)**:
   - Automated sequential invoice generation (`LK-INV-YYYY-XXXX`).
   - 18% inclusive GST calculation (CGST 9% + SGST 9% intra-Karnataka vs IGST 18% interstate).
   - Printable tax invoice modal and Razorpay payment link generation stub.

9. **Dual Certificate Management (`/certificates`)**:
   - Distinct tracking for:
     1. Internal *LearnersKart Course Completion Certificate* (with 35 PDUs).
     2. External *Official Provider Certification* (PMI, Scrum Alliance, Axelos) recording external exam dates and verification reference.
   - Public online certificate verification endpoint (`/api/certificates/verify/[code]`).

10. **Reports Suite (`/reports`)**:
    - 14 dedicated management reports with CSV export and print-to-PDF formatting.

11. **Marketing & Webhook Ingestion (`/marketing`)**:
    - UTM Campaign URL builder for ad attribution.
    - Public REST API endpoint (`POST /api/lead-capture`) and interactive sandbox form.

---

## 4. Website Lead Capture Webhook (`POST /api/lead-capture`)

Integrate any enquiry form on `www.learnerskart.com` with this CRM endpoint:

```bash
curl -X POST http://localhost:3000/api/lead-capture \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Siddharth Sen",
    "email": "siddharth.sen@enterprise.in",
    "phoneNumber": "+91 98450 77889",
    "courseName": "PMP Certification Training",
    "leadSource": "WEBSITE",
    "utmSource": "google_ads",
    "utmCampaign": "pmp_q1_2026",
    "landingPageUrl": "https://www.learnerskart.com/courses/pmp",
    "consentObtained": true,
    "consentPurpose": "DPDP Act 2023: Contact regarding training enquiry"
  }'
```

---

## 5. Running the 12 Critical Management Acceptance Tests

Run the automated test script that queries PostgreSQL directly to verify answers for the 12 Section 20 management questions:

```bash
node scripts/acceptance_test.mjs
```

### Verified Test Results (12 / 12 PASS):
1. **Website to Lead Conversion**: Verified against `website_events` and `leads` records.
2. **Top Marketing Channel**: Realized revenue calculated by acquisition source.
3. **Calls per Sales Rep Today**: Actual call activity logs queried.
4. **Average Response Time**: Time difference between lead creation and first logged call.
5. **Highest Converting Courses**: Enrolments divided by leads per course.
6. **Monthly Enrolments**: Active student count enrolled in the current calendar month.
7. **Monthly Revenue**: Aggregated `PAID` payment records with 18% GST.
8. **Pending Payments**: Total `balanceRemaining` across partial invoices.
9. **Learners Falling Behind**: Flagged active learners below 40% course syllabus progress.
10. **Course Completions**: Learners verified at 100% progress.
11. **Certificates Pending Verification**: Count of certificates pending audit vs issued.
12. **Top Sales Rep by Enrolments**: Sales representative scorecard leader.

---

## 6. Local Setup & Production Deployment

### Local Development
```bash
# 1. Install dependencies
npm install

# 2. Setup PostgreSQL database and run migrations
npx prisma generate
npx prisma db push

# 3. Seed demo data
node scripts/seed.mjs
node scripts/seed_phase2.mjs
node scripts/seed_full_ecosystem.mjs

# 4. Start Next.js development server
npm run dev
# Or build and run production server
npm run build
npm run start
```

### Docker Deployment
```bash
docker-compose up -d --build
```

### Automated Nightly Backup
```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/backup_db.ps1
```
