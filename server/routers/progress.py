from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from server.database import get_db
from server.models import ExplorerProgress, Explorer, Quest
from server.schemas import (
    ExplorerProgressCreate,
    ExplorerProgressUpdate,
    ExplorerProgressResponse,
)

router = APIRouter(prefix="/progress", tags=["Explorer Progress"])


@router.get("", response_model=List[ExplorerProgressResponse], summary="List explorer progress records")
def list_progress(
    explorer_id: Optional[int] = Query(None, description="Filter by explorer ID"),
    quest_id: Optional[int] = Query(None, description="Filter by quest ID"),
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status (NOT_STARTED, IN_PROGRESS, COMPLETED)"),
    db: Session = Depends(get_db),
):
    query = db.query(ExplorerProgress)
    if explorer_id is not None:
        query = query.filter(ExplorerProgress.explorer_id == explorer_id)
    if quest_id is not None:
        query = query.filter(ExplorerProgress.quest_id == quest_id)
    if status_filter:
        query = query.filter(ExplorerProgress.status == status_filter.upper())
    return query.order_by(ExplorerProgress.updated_at.desc()).all()


@router.get("/{progress_id}", response_model=ExplorerProgressResponse, summary="Get single progress record")
def get_progress_item(progress_id: int, db: Session = Depends(get_db)):
    progress = db.query(ExplorerProgress).filter(ExplorerProgress.id == progress_id).first()
    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Progress record with ID {progress_id} not found."
        )
    return progress


@router.post("", response_model=ExplorerProgressResponse, status_code=status.HTTP_201_CREATED, summary="Initialize or update explorer quest progress")
def create_or_init_progress(payload: ExplorerProgressCreate, db: Session = Depends(get_db)):
    # Verify Explorer
    explorer = db.query(Explorer).filter(Explorer.id == payload.explorer_id).first()
    if not explorer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Explorer with ID {payload.explorer_id} not found."
        )
    # Verify Quest
    quest = db.query(Quest).filter(Quest.id == payload.quest_id).first()
    if not quest:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Quest with ID {payload.quest_id} not found."
        )

    # Check for existing progress
    existing = db.query(ExplorerProgress).filter(
        ExplorerProgress.explorer_id == payload.explorer_id,
        ExplorerProgress.quest_id == payload.quest_id,
    ).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Progress record already exists for Explorer {payload.explorer_id} and Quest {payload.quest_id} with status '{existing.status}'. Use PATCH to update."
        )

    progress = ExplorerProgress(**payload.model_dump())
    if progress.status == "COMPLETED" and not progress.completed_at:
        progress.completed_at = datetime.now(timezone.utc)
        # Grant XP, Smriti Shards, and level up
        explorer.xp += quest.xp_reward
        explorer.level = 1 + (explorer.xp // 500)
        explorer.smriti_shards += max(15, round(quest.xp_reward / 5))

    db.add(progress)
    db.commit()
    db.refresh(progress)
    return progress


@router.patch("/{progress_id}", response_model=ExplorerProgressResponse, summary="Update progress status, score, or notes")
def update_progress(progress_id: int, payload: ExplorerProgressUpdate, db: Session = Depends(get_db)):
    progress = db.query(ExplorerProgress).filter(ExplorerProgress.id == progress_id).first()
    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Progress record with ID {progress_id} not found."
        )

    update_data = payload.model_dump(exclude_unset=True)
    previous_status = progress.status

    for field, val in update_data.items():
        setattr(progress, field, val)

    # If status transitioned to COMPLETED, record completion time and award quest XP
    if "status" in update_data and update_data["status"] == "COMPLETED" and previous_status != "COMPLETED":
        if not progress.completed_at:
            progress.completed_at = datetime.now(timezone.utc)
        
        # Award XP to explorer
        explorer = db.query(Explorer).filter(Explorer.id == progress.explorer_id).first()
        quest = db.query(Quest).filter(Quest.id == progress.quest_id).first()
        if explorer and quest:
            explorer.xp += quest.xp_reward
            explorer.level = 1 + (explorer.xp // 500)
            explorer.smriti_shards += max(15, round(quest.xp_reward / 5))

    db.commit()
    db.refresh(progress)
    return progress


@router.delete("/{progress_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a progress record")
def delete_progress(progress_id: int, db: Session = Depends(get_db)):
    progress = db.query(ExplorerProgress).filter(ExplorerProgress.id == progress_id).first()
    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Progress record with ID {progress_id} not found."
        )
    db.delete(progress)
    db.commit()
    return None
