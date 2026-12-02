import os
from typing import List, Optional
from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from server.database import get_db
from server.models import Explorer, ExplorerProgress, Quest, Artifact
from server.schemas import (
    ExplorerCreate,
    ExplorerUpdate,
    ExplorerResponse,
    ExplorerDetailResponse,
)

router = APIRouter(prefix="/explorers", tags=["Explorers"])
ADMIN_PASSCODE = os.getenv("HERITAGE_ADMIN_KEY", "heritage-admin-2026")


class AdminVerifyRequest(BaseModel):
    passcode: str


@router.post("/admin/verify", summary="Verify admin passcode")
def verify_admin(payload: AdminVerifyRequest):
    if payload.passcode.strip() != ADMIN_PASSCODE:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin passcode.",
        )
    return {"ok": True}


@router.get("/admin/participants", summary="Admin view of all registered participants and their quest history")
def admin_list_participants(
    x_admin_key: Optional[str] = Header(default=None, alias="X-Admin-Key"),
    db: Session = Depends(get_db),
):
    if not x_admin_key or x_admin_key.strip() != ADMIN_PASSCODE:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Admin authentication required.",
        )

    explorers = db.query(Explorer).order_by(Explorer.created_at.desc(), Explorer.id.desc()).all()
    quests_by_id = {q.id: q for q in db.query(Quest).all()}

    participants = []
    total_xp = 0
    total_shards = 0
    total_completed = 0

    for exp in explorers:
        progress_records = db.query(ExplorerProgress).filter(ExplorerProgress.explorer_id == exp.id).all()
        completed = [p for p in progress_records if p.status == "COMPLETED"]
        in_progress = [p for p in progress_records if p.status == "IN_PROGRESS"]

        total_xp += exp.xp or 0
        total_shards += exp.smriti_shards or 0
        total_completed += len(completed)

        quest_history = []
        for p in progress_records:
            q = quests_by_id.get(p.quest_id)
            quest_history.append({
                "quest_id": p.quest_id,
                "quest_title": q.title if q else f"Quest #{p.quest_id}",
                "status": p.status,
                "score": p.score,
                "notes": p.notes,
                "completed_at": p.completed_at.isoformat() if p.completed_at else None,
            })

        participants.append({
            "id": exp.id,
            "name": exp.name,
            "email": exp.email,
            "home_state": exp.home_state,
            "title": exp.title,
            "level": exp.level,
            "xp": exp.xp,
            "smriti_shards": exp.smriti_shards,
            "created_at": exp.created_at.isoformat() if exp.created_at else None,
            "quests_completed": len(completed),
            "quests_in_progress": len(in_progress),
            "total_score": sum(p.score for p in progress_records),
            "quest_history": quest_history,
        })

    return {
        "summary": {
            "total_participants": len(participants),
            "total_xp": total_xp,
            "total_smriti_shards": total_shards,
            "total_quests_completed": total_completed,
        },
        "participants": participants,
    }


@router.get("", response_model=List[ExplorerResponse], summary="List all explorers")
def list_explorers(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    search: Optional[str] = Query(None, description="Search by name, email, or title"),
    db: Session = Depends(get_db),
):
    query = db.query(Explorer)
    if search:
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Explorer.name.ilike(search_filter),
                Explorer.email.ilike(search_filter),
                Explorer.title.ilike(search_filter),
            )
        )
    return query.order_by(Explorer.level.desc(), Explorer.xp.desc()).offset(skip).limit(limit).all()


@router.get("/leaderboard", summary="Get ranked explorer leaderboard with quest and artifact stats")
def get_leaderboard(db: Session = Depends(get_db)):
    explorers = db.query(Explorer).order_by(Explorer.xp.desc(), Explorer.level.desc()).all()
    leaderboard = []
    for idx, exp in enumerate(explorers, start=1):
        progress_records = db.query(ExplorerProgress).filter(ExplorerProgress.explorer_id == exp.id).all()
        completed = [p for p in progress_records if p.status == "COMPLETED"]
        in_progress = [p for p in progress_records if p.status == "IN_PROGRESS"]
        completed_quest_ids = [p.quest_id for p in completed]
        artifacts_count = 0
        if completed_quest_ids:
            artifacts_count = db.query(Quest).filter(
                Quest.id.in_(completed_quest_ids),
                Quest.artifact_id.isnot(None)
            ).count()
        leaderboard.append({
            "rank": idx,
            "id": exp.id,
            "name": exp.name,
            "email": exp.email,
            "title": exp.title,
            "avatar_url": exp.avatar_url,
            "home_state": exp.home_state,
            "level": exp.level,
            "xp": exp.xp,
            "smriti_shards": exp.smriti_shards,
            "quests_completed": len(completed),
            "quests_in_progress": len(in_progress),
            "artifacts_unlocked": artifacts_count,
            "total_score": sum(p.score for p in progress_records),
        })
    return leaderboard


@router.get("/{explorer_id}", response_model=ExplorerDetailResponse, summary="Get explorer details and quest progress")
def get_explorer(explorer_id: int, db: Session = Depends(get_db)):
    explorer = db.query(Explorer).filter(Explorer.id == explorer_id).first()
    if not explorer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Explorer with ID {explorer_id} not found."
        )
    return explorer


@router.post("", response_model=ExplorerResponse, status_code=status.HTTP_201_CREATED, summary="Create a new explorer")
def create_explorer(payload: ExplorerCreate, db: Session = Depends(get_db)):
    existing = db.query(Explorer).filter(Explorer.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Explorer with email '{payload.email}' already exists."
        )
    explorer = Explorer(**payload.model_dump())
    db.add(explorer)
    db.commit()
    db.refresh(explorer)
    return explorer


class ParticipantLoginRequest(BaseModel):
    email: str
    name: Optional[str] = None
    home_state: Optional[str] = None
    title: Optional[str] = None


@router.post("/login", summary="Sign in an existing participant by email or register a new one")
def login_participant(payload: ParticipantLoginRequest, db: Session = Depends(get_db)):
    clean_email = payload.email.strip().lower()
    if not clean_email or "@" not in clean_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid email address.",
        )

    existing = db.query(Explorer).filter(func.lower(Explorer.email) == clean_email).first()
    if existing:
        return {"explorer": ExplorerResponse.model_validate(existing), "is_new": False}

    if not payload.name or not payload.name.strip():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No participant found with this email. Switch to Register to create your account.",
        )

    new_explorer = Explorer(
        name=payload.name.strip(),
        email=clean_email,
        home_state=payload.home_state.strip() if payload.home_state else None,
        title=payload.title.strip() if payload.title and payload.title.strip() else "Heritage Seeker",
    )
    db.add(new_explorer)
    db.commit()
    db.refresh(new_explorer)
    return {"explorer": ExplorerResponse.model_validate(new_explorer), "is_new": True}


@router.put("/{explorer_id}", response_model=ExplorerResponse, summary="Update explorer details")
@router.patch("/{explorer_id}", response_model=ExplorerResponse, summary="Partially update explorer details")
def update_explorer(explorer_id: int, payload: ExplorerUpdate, db: Session = Depends(get_db)):
    explorer = db.query(Explorer).filter(Explorer.id == explorer_id).first()
    if not explorer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Explorer with ID {explorer_id} not found."
        )
    update_data = payload.model_dump(exclude_unset=True)
    if "email" in update_data and update_data["email"] != explorer.email:
        existing = db.query(Explorer).filter(Explorer.email == update_data["email"]).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Email '{update_data['email']}' is already in use by another explorer."
            )
    for field, val in update_data.items():
        setattr(explorer, field, val)
    db.commit()
    db.refresh(explorer)
    return explorer


@router.delete("/{explorer_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete an explorer")
def delete_explorer(explorer_id: int, db: Session = Depends(get_db)):
    explorer = db.query(Explorer).filter(Explorer.id == explorer_id).first()
    if not explorer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Explorer with ID {explorer_id} not found."
        )
    db.delete(explorer)
    db.commit()
    return None


@router.get("/{explorer_id}/summary", summary="Get aggregated stats and unlocked artifacts for an explorer")
def get_explorer_summary(explorer_id: int, db: Session = Depends(get_db)):
    explorer = db.query(Explorer).filter(Explorer.id == explorer_id).first()
    if not explorer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Explorer with ID {explorer_id} not found."
        )
    
    progress_records = db.query(ExplorerProgress).filter(ExplorerProgress.explorer_id == explorer_id).all()
    completed = [p for p in progress_records if p.status == "COMPLETED"]
    in_progress = [p for p in progress_records if p.status == "IN_PROGRESS"]
    
    # Retrieve artifacts awarded by completed quests
    completed_quest_ids = [p.quest_id for p in completed]
    unlocked_artifacts = []
    if completed_quest_ids:
        quests_with_artifacts = db.query(Quest).filter(
            Quest.id.in_(completed_quest_ids),
            Quest.artifact_id.isnot(None)
        ).all()
        artifact_ids = [q.artifact_id for q in quests_with_artifacts]
        if artifact_ids:
            unlocked_artifacts = db.query(Artifact).filter(Artifact.id.in_(artifact_ids)).all()

    return {
        "explorer": {
            "id": explorer.id,
            "name": explorer.name,
            "email": explorer.email,
            "title": explorer.title,
            "level": explorer.level,
            "xp": explorer.xp,
            "smriti_shards": explorer.smriti_shards,
            "avatar_url": explorer.avatar_url,
            "bio": explorer.bio,
            "home_state": explorer.home_state,
        },
        "statistics": {
            "quests_completed": len(completed),
            "quests_in_progress": len(in_progress),
            "total_quests_tracked": len(progress_records),
            "total_score_accumulated": sum(p.score for p in progress_records),
            "artifacts_unlocked_count": len(unlocked_artifacts),
        },
        "unlocked_artifacts": [
            {
                "id": a.id,
                "name": a.name,
                "description": a.description,
                "rarity": a.rarity,
                "power_attribute": a.power_attribute,
                "icon_url": a.icon_url,
                "lore": a.lore,
                "origin_region": a.origin_region,
                "era": a.era,
                "material": a.material,
                "realm_id": a.realm_id,
                "translations": a.translations,
            }
            for a in unlocked_artifacts
        ]
    }
