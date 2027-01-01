from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date

from ..database import get_db
from ..models import Campaign, AuditLog, User
from .auth import get_current_user

router = APIRouter(
    prefix="/campaigns",
    tags=["Campaigns"]
)


class CampaignCreate(BaseModel):
    name: str
    objective: str
    audience: str
    budget: float
    start_date: date
    end_date: date
    description: str = ""

    program: str | None = None
    event_date: date | None = None
    event_time: str | None = None
    registration_goal: int | None = None

class ContentValidationRequest(BaseModel):
    google_headline: str = ""
    google_description: str = ""
    ad_copy: str = ""
    form_fields: list[str] = []


class ContentValidationResponse(BaseModel):
    valid: bool
    errors: list[str]


@router.post("/")
def create_campaign(
    data: CampaignCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "marketing":
        raise HTTPException(status_code=403, detail="Marketing access required")

    if data.end_date < data.start_date:
        raise HTTPException(status_code=400, detail="End date must be after start date")

    campaign = Campaign(**data.model_dump())

    db.add(campaign)
    db.add(AuditLog(
        user_id=current_user.id,
        action="Campaign Created",
        details=f"Created campaign: {campaign.name}"
    ))
    db.commit()
    db.refresh(campaign)

    return campaign


@router.get("/")
def list_campaigns(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "marketing":
        raise HTTPException(status_code=403, detail="Marketing access required")

    return db.query(Campaign).order_by(Campaign.id.desc()).all()

@router.get("/{campaign_id}/recommendations")
def get_recommendations(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "marketing":
        raise HTTPException(
            status_code=403,
            detail="Marketing access required"
        )

    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id
    ).first()

    if not campaign:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    budget = campaign.budget
    audience = campaign.audience
    program = campaign.program or "Selected university program"

    # Estimated cost per registration for each channel.
    channel_data = [
        {
            "name": "Meta Ads",
            "percentage": 30,
            "cost_per_registration": 20,
            "audience": audience,
            "reason": "Useful for reaching prospective students through targeted social campaigns."
        },
        {
            "name": "Google Search",
            "percentage": 25,
            "cost_per_registration": 30,
            "audience": "Students actively searching for " + program,
            "reason": "Reaches people who are actively researching relevant programs."
        },
        {
            "name": "LinkedIn Ads",
            "percentage": 20,
            "cost_per_registration": 40,
            "audience": "Working professionals and graduates",
            "reason": "Useful for reaching professionals interested in higher education."
        },
        {
            "name": "Retargeting",
            "percentage": 10,
            "cost_per_registration": 15,
            "audience": "Previous website visitors and interested students",
            "reason": "Reconnects with people who previously showed interest."
        },
        {
            "name": "Email Marketing",
            "percentage": 15,
            "cost_per_registration": 5,
            "audience": "Existing student enquiry and prospect lists",
            "reason": "Provides a cost-effective way to follow up with interested prospects."
        }
    ]

    channels = []

    for item in channel_data:
        estimated_budget = round(
            budget * item["percentage"] / 100, 2
        )

        estimated_registrations = int(
            estimated_budget / item["cost_per_registration"]
        )

        channels.append({
            **item,
            "estimated_budget": estimated_budget,
            "estimated_registrations": estimated_registrations,
            "selected": True
        })

    total_registrations = sum(
        channel["estimated_registrations"]
        for channel in channels
    )

    registration_goal = campaign.registration_goal or 0

    objective = campaign.objective.lower()

    if "admission" in objective:
        ideas = [
            "Create course-specific admission advertisements.",
            "Publish student success stories and testimonials.",
            "Run a lead-generation campaign with an enquiry form."
        ]
    elif "event" in objective:
        ideas = [
            "Create event announcement posts and countdown stories.",
            "Share speaker introductions and event highlights.",
            "Send registration reminders to interested students."
        ]
    elif "engagement" in objective:
        ideas = [
            "Run student polls, quizzes and interactive stories.",
            "Publish student campus-life videos.",
            "Create a student newsletter with campus updates."
        ]
    else:
        ideas = [
            "Publish university achievements and campus highlights.",
            "Create short videos showcasing facilities and student life.",
            "Run targeted advertisements to build university awareness."
        ]

    return {
        "campaign_id": campaign.id,
        "campaign_name": campaign.name,
        "program": program,
        "total_budget": budget,
        "registration_goal": registration_goal,
        "estimated_total_registrations": total_registrations,
        "goal_difference": total_registrations - registration_goal,
        "goal_met": total_registrations >= registration_goal,
        "recommended_channels": channels,
        "content_ideas": ideas,
        "audience_tip": (
            f"Target {audience} with messaging relevant to {program}."
        ),
        "note": (
            "Registration estimates use illustrative cost-per-registration "
            "assumptions and are not guaranteed results."
        )
    }

@router.post("/{campaign_id}/submit")
def submit_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "marketing":
        raise HTTPException(status_code=403, detail="Marketing access required")

    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()

    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    if campaign.status != "Draft":
        raise HTTPException(status_code=400, detail="Only draft campaigns can be submitted")

    campaign.status = "Pending Approval"
    db.add(AuditLog(
        user_id=current_user.id,
        action="Campaign Submitted",
        details=f"Submitted campaign: {campaign.name}"
    ))
    db.commit()
    db.refresh(campaign)

    return {"message": "Campaign submitted for approval", "campaign": campaign}


@router.get("/pending")
def pending_campaigns(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "admissions":
        raise HTTPException(status_code=403, detail="Admissions access required")

    return db.query(Campaign).filter(
        Campaign.status == "Pending Approval"
    ).all()


@router.patch("/{campaign_id}/decision")
def campaign_decision(
    campaign_id: int,
    decision: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "admissions":
        raise HTTPException(status_code=403, detail="Admissions access required")

    if decision not in ["Approved", "Rejected"]:
        raise HTTPException(status_code=400, detail="Invalid decision")

    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()

    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    if campaign.status != "Pending Approval":
        raise HTTPException(status_code=400, detail="Campaign is not awaiting approval")

    campaign.status = decision
    db.add(AuditLog(
        user_id=current_user.id,
        action=f"Campaign {decision}",
        details=f"{decision} campaign: {campaign.name}"
    ))
    db.commit()
    db.refresh(campaign)

    return {"message": f"Campaign {decision.lower()}", "campaign": campaign}
@router.get("/audit-logs")
def get_audit_logs(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    logs = (
        db.query(AuditLog, User.name, User.email)
        .join(User, AuditLog.user_id == User.id)
        .order_by(AuditLog.created_at.desc())
        .all()
    )

    return [
        {
            "id": log.id,
            "user": name,
            "email": email,
            "action": log.action,
            "details": log.details,
            "created_at": log.created_at
        }
        for log, name, email in logs
    ]

@router.post("/{campaign_id}/validate-content")
def validate_campaign_content(
    campaign_id: int,
    data: ContentValidationRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "marketing":
        raise HTTPException(
            status_code=403,
            detail="Marketing access required"
        )

    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id
    ).first()

    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    errors = []

    if len(data.google_headline) > 30:
        errors.append("Google headline must not exceed 30 characters.")

    if len(data.google_description) > 90:
        errors.append("Google description must not exceed 90 characters.")

    prohibited_phrases = [
        "guaranteed admission",
        "guaranteed placement",
        "100% placement",
        "guaranteed job",
        "guaranteed selection"
    ]

    combined_copy = (data.ad_copy + " " + data.google_headline + " " +
                     data.google_description).lower()

    for phrase in prohibited_phrases:
        if phrase in combined_copy:
            errors.append(
                f"Prohibited promise detected: '{phrase}'."
            )

    consent_fields = [
        field.strip().lower() for field in data.form_fields
    ]

    has_email = any("email" in field for field in consent_fields)
    has_consent = any(
        "consent" in field or "permission" in field
        for field in consent_fields
    )

    if not has_email:
        errors.append("Registration form must include an email field.")

    if not has_consent:
        errors.append("Registration form must include an email-consent field.")

    return {
        "valid": len(errors) == 0,
        "errors": errors,
        "message": (
            "Content passed validation."
            if not errors else "Content needs correction."
        )
    }
