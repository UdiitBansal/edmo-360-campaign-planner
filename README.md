# EDMO 360 Campaign Planner

A full-stack campaign planning application built for the fictional Connected University as part of the EDMO Software Engineer Intern assessment.

## Features

- Create and manage university marketing campaigns.
- Generate marketing channel recommendations for Meta Ads, Google Search, LinkedIn Ads, Retargeting and Email Marketing.
- View estimated budgets and registrations for each channel.
- Select marketing channels and edit their budgets with a total-budget limit.
- Submit campaigns for Admissions approval.
- Role-based access for Marketing and Admissions users.
- Approve or reject submitted campaigns.
- Maintain audit logs of campaign activities.
- Validate campaign content through a backend API, including Google Ads character limits, prohibited promises and email-consent requirements.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JWT |
| API Testing | FastAPI Swagger UI |

## Project Structure

```text
edmo-360-campaign-planner/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   └── campaigns.py
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── security.py
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
└── README.md
```

## Setup and Installation

### 1. Backend

Open PowerShell:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
Copy-Item .env.example .env
py -m uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 2. Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Database

SQLite is used for persistent application data.

Main database models include:

- **User:** User details, roles and authentication information.
- **Campaign:** Campaign details, objectives, budgets, dates and status.
- **AuditLog:** Records campaign-related user activities.

## User Roles

**Marketing**
- Create and view campaigns.
- Generate recommendations.
- Submit campaigns for approval.
- Access campaign planning features.

**Admissions**
- View pending campaigns.
- Approve or reject campaign submissions.

Role restrictions are enforced through backend API checks.

## Recommendation and Validation Logic

Marketing recommendations use predefined channel allocation percentages and illustrative cost-per-registration assumptions.

Content validation checks:
- Google headline length (maximum 30 characters).
- Google description length (maximum 90 characters).
- Prohibited admission and placement promises.
- Email and email-consent fields in registration forms.

Registration estimates are illustrative and are not guaranteed results.

## Testing

The FastAPI Swagger interface can be used to test API endpoints:

http://127.0.0.1:8000/docs

Automated test coverage and additional workflow checks are areas for further improvement.

## AI Tools

AI-assisted development tools were used for coding assistance, debugging, documentation and implementation guidance. The application logic and implementation were reviewed and tested during development.

## Future Improvements

- Persistent storage of selected channel plans and budgets.
- Generated and editable ad copy and landing-page content.
- Complete asset approval workflow.
- Simulated campaign launch.
- Expanded automated test coverage.
- Production deployment and security improvements.

## Project Purpose

This project demonstrates full-stack development, REST API design, authentication, role-based access, campaign planning, budget calculations and content validation.
