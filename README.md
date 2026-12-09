# APAAR Verify — National Student Data & Academic Verification Platform

**APAAR Verify** is an official student data management and automated academic verification platform built for AICTE-approved institutions and the Ministry of Education. It streamlines the enrollment and real-time validation of students identified by their unique 12-digit **Automated Permanent Academic Account Registry (APAAR)** ID against national repositories (DigiLocker / National Academic Depository).

---

## Architecture & Technology Stack

- **Frontend**: React (Vite), Tailwind CSS v4, Recharts, Axios, React Router, Lucide Icons
  - Typography: `Merriweather` (Headings) and `Source Sans 3` (Body)
  - Color Palette: Deep Navy (`#1F3A5F`), Saffron (`#E08A1E`), Off-White background (`#F6F5F1`), Muted Status Tones
- **Backend**: Django 6.0 + Django REST Framework, SimpleJWT (JWT Authentication)
- **PDF Generation**: ReportLab for authentic downloadable certificates
- **Database**: MySQL (Aiven compatible with optional SSL) with automated fallback to SQLite3 for local setup
- **Deployment**:
  - Frontend: Firebase Hosting
  - Backend: Render Web Service
  - Database: Aiven Cloud MySQL

---

## Three Dedicated Dashboards & Roles

1. **Student Portal (`/api/student/` | `/student/dashboard`)**:
   - Authenticate via 12-digit APAAR ID and 6-digit OTP (5 min validity, max 3 attempts).
   - View student profile, college enrollment, and 3-step verification timeline (*Submitted &rarr; Checked &rarr; Verified*).
   - Instant PDF download of official **Certificate of Verified APAAR Identity** (strictly restricted to `VERIFIED` students).
   - Transparent discrepancy reasons displayed if record is `REJECTED`.

2. **Institution Portal (`/api/college/` | `/college/dashboard`)**:
   - Self-registration with AICTE approval code (requires AICTE admin approval before login).
   - 4 live counters: *Total Students, Verified, Pending, Rejected*.
   - Add new student with real-time validation against the Mock APAAR / DigiLocker service.
   - For rejected records: **Edit & Resubmit** workflow with reason display and re-verification.
   - Institutional isolation: A college can only view and manage its own students.

3. **AICTE Admin Portal (`/api/admin/` | `/admin/dashboard`)**:
   - 5 macro metrics: Colleges, Students, Verified, Pending, Rejected.
   - **Recharts Data Visualizations**:
     - *Students by State* stacked bar chart.
     - *Verification Status* donut chart.
   - Institutional approval & rejection workflow with administrative reasoning.
   - Searchable national student directory.
   - Filterable **CSV Report Export** (*filtered by State, College, Status*).
   - Tamper-evident **System Audit Trail** recording actor, role, action, target, IP, and timestamp.

---

## Local Development Setup

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# (Optional) Create and activate virtual environment
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
# Copy .env.example to .env (already configured with SQLite default)
cp .env.example .env

# Run database migrations
python manage.py makemigrations accounts core
python manage.py migrate

# Seed realistic demo database (1 Admin, 7 Colleges, 82 Students across 5 states)
python manage.py seed_demo

# Run automated tests (14 test cases covering permissions, 12-digit check, duplicate APAAR, OTP expiry)
pytest

# Start backend server on port 8000
python manage.py runserver 8000
```

### 2. Frontend Setup

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install npm dependencies
npm install

# (Optional) Review .env
# VITE_API_BASE_URL=http://127.0.0.1:8000

# Start Vite development server
npm run dev
```

Visit **`http://localhost:5173`** in your browser.

---

## Demo Credentials (Generated via `seed_demo`)

| Role | Identifier / Email | Password / OTP | Notes |
|---|---|---|---|
| **AICTE Admin** | `admin@aicte.gov.in` | `AdminPassword@123` | Full dashboard, state charts, college approvals, audit logs |
| **College (Approved)** | `cbit@aicte.edu.in` | `CollegePassword@123` | Chaitanya Bharathi Institute of Technology (Telangana) |
| **College (Approved)** | `coep@aicte.edu.in` | `CollegePassword@123` | College of Engineering Pune (Maharashtra) |
| **College (Approved)** | `psg@aicte.edu.in` | `CollegePassword@123` | PSG College of Technology (Tamil Nadu) |
| **College (Approved)** | `bms@aicte.edu.in` | `CollegePassword@123` | BMS College of Engineering (Karnataka) |
| **College (Pending)** | `svnit@aicte.edu.in` | `CollegePassword@123` | SVNIT (Gujarat) — Tests pending approval blocking & admin approval |
| **Student (Verified)** | APAAR: `1000 2000 3001` | *Demo OTP auto-filled* | Aarav Sharma (Can download official PDF certificate) |
| **Student (Pending)** | APAAR: `1000 3000 4001` | *Demo OTP auto-filled* | Kavita Nair (Pending automated verification check) |
| **Student (Rejected)** | APAAR: `1000 5000 6001` | *Demo OTP auto-filled* | Vikrant Rathi (Rejection reason displayed: ID not in registry) |

*Note on Demo OTP: In development mode (`OTP_DEMO_MODE=true`), OTPs are printed to the backend console and returned in API responses for instant testing without an SMS gateway.*

---

## API Endpoints Reference

### Common Authentication (`/api/auth/`)
- `POST /api/auth/college/register/` &mdash; Self-register college institution (`PENDING_APPROVAL`)
- `POST /api/auth/college/login/` &mdash; College email + password authentication (approved only)
- `POST /api/auth/admin/login/` &mdash; AICTE admin email + password authentication
- `POST /api/auth/student/send-otp/` &mdash; Initiates 6-digit OTP for 12-digit APAAR ID
- `POST /api/auth/student/verify-otp/` &mdash; Verifies OTP (max 3 attempts, 5 min window) & issues JWT
- `POST /api/auth/token/refresh/` &mdash; SimpleJWT token rotation
- `GET  /api/auth/me/` &mdash; Returns current authenticated profile

### Student API (`/api/student/` &bull; `IsStudent` Permission)
- `GET  /api/student/profile/` &mdash; View personal verified academic credentials
- `GET  /api/student/status-timeline/` &mdash; 3-step verification progress timeline
- `GET  /api/student/certificate/` &mdash; Download official PDF certificate (VERIFIED only, 403 otherwise)

### College API (`/api/college/` &bull; `IsCollege` Permission)
- `GET  /api/college/dashboard/` &mdash; Metrics summary (*Total, Verified, Pending, Rejected*)
- `GET  /api/college/students/` &mdash; Paginated student list with search & status filters
- `POST /api/college/students/` &mdash; Enroll student & execute instant Mock APAAR verification
- `GET  /api/college/students/<id>/` &mdash; Fetch single institutional record
- `PUT  /api/college/students/<id>/` &mdash; Update rejected student record & re-verify
- `POST /api/college/students/<id>/resubmit/` &mdash; Trigger re-check against registry

### Admin API (`/api/admin/` &bull; `IsAicteAdmin` Permission)
- `GET  /api/admin/dashboard/` &mdash; National totals for colleges and students
- `GET  /api/admin/charts/students-by-state/` &mdash; Aggregated state distribution data
- `GET  /api/admin/charts/verification-status/` &mdash; Breakdown counts for donut chart
- `GET  /api/admin/colleges/` &mdash; Filterable institutional directory
- `POST /api/admin/colleges/<id>/approve/` &mdash; Approve college institution
- `POST /api/admin/colleges/<id>/reject/` &mdash; Reject college application with reason
- `GET  /api/admin/students/` &mdash; Nationwide student directory
- `GET  /api/admin/reports/export/` &mdash; Filterable CSV report download
- `GET  /api/admin/audit-logs/` &mdash; Paginated system audit log trail

---

## Production Deployment Notes

### 1. Render (Backend)
- Deploy using the provided `backend/render.yaml` blueprint or as a Web Service.
- Set environment variables on Render:
  - `SECRET_KEY`: High-entropy string
  - `DEBUG`: `False`
  - `ALLOWED_HOSTS`: `.render.com,your-custom-domain.com`
  - `CORS_ALLOWED_ORIGINS`: `https://your-firebase-app.web.app,https://your-firebase-app.firebaseapp.com`
  - `DB_ENGINE`: `mysql` (when connecting to Aiven)
  - `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_SSL_CA`
- Build command: `pip install -r requirements.txt && python manage.py migrate && python manage.py seed_demo`
- Start command: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`

### 2. Aiven (MySQL Database)
- Create a MySQL service in the Aiven Cloud console.
- Download the CA certificate (`ca.pem`).
- Set `DB_SSL_CA=/path/to/ca.pem` and provide host, user, port, and password in backend `.env`.

### 3. Firebase Hosting (Frontend)
- Deploy frontend using Firebase CLI:
  ```bash
  cd frontend
  npm run build
  npm install -g firebase-tools
  firebase login
  firebase init hosting  # Select dist folder as public directory and configure as single-page app
  firebase deploy --only hosting
  ```
- Configured with `frontend/firebase.json` containing SPA rewrites to `/index.html`.

