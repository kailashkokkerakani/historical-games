from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from server.database import get_db
from server.models import Quest, Realm, Artifact, Explorer, ExplorerProgress
from server.schemas import (
    QuestCreate,
    QuestUpdate,
    QuestResponse,
    QuestCompleteRequest,
    QuestCompleteResponse,
)

router = APIRouter(prefix="/quests", tags=["Quests"])


@router.get("", response_model=List[QuestResponse], summary="List quests with optional realm/difficulty filter")
def list_quests(
    realm_id: Optional[int] = Query(None, description="Filter quests by Realm ID"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty (Easy, Medium, Hard, Legendary)"),
    db: Session = Depends(get_db),
):
    query = db.query(Quest)
    if realm_id is not None:
        query = query.filter(Quest.realm_id == realm_id)
    if difficulty:
        query = query.filter(Quest.difficulty.ilike(difficulty))
    return query.order_by(Quest.realm_id.asc(), Quest.order_index.asc()).all()


@router.get("/{quest_id}", response_model=QuestResponse, summary="Get quest details and reward artifact")
def get_quest(quest_id: int, db: Session = Depends(get_db)):
    quest = db.query(Quest).filter(Quest.id == quest_id).first()
    if not quest:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Quest with ID {quest_id} not found."
        )
    return quest


@router.post("", response_model=QuestResponse, status_code=status.HTTP_201_CREATED, summary="Create a new quest")
def create_quest(payload: QuestCreate, db: Session = Depends(get_db)):
    # Validate realm exists
    realm = db.query(Realm).filter(Realm.id == payload.realm_id).first()
    if not realm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Realm with ID {payload.realm_id} does not exist."
        )
    # Validate artifact if specified
    if payload.artifact_id is not None:
        artifact = db.query(Artifact).filter(Artifact.id == payload.artifact_id).first()
        if not artifact:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Artifact with ID {payload.artifact_id} does not exist."
            )
            
    quest = Quest(**payload.model_dump())
    db.add(quest)
    db.commit()
    db.refresh(quest)
    return quest


@router.put("/{quest_id}", response_model=QuestResponse, summary="Update quest details")
def update_quest(quest_id: int, payload: QuestUpdate, db: Session = Depends(get_db)):
    quest = db.query(Quest).filter(Quest.id == quest_id).first()
    if not quest:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Quest with ID {quest_id} not found."
        )
    update_data = payload.model_dump(exclude_unset=True)
    if "realm_id" in update_data and update_data["realm_id"] is not None:
        realm = db.query(Realm).filter(Realm.id == update_data["realm_id"]).first()
        if not realm:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Realm with ID {update_data['realm_id']} does not exist."
            )
    if "artifact_id" in update_data and update_data["artifact_id"] is not None:
        artifact = db.query(Artifact).filter(Artifact.id == update_data["artifact_id"]).first()
        if not artifact:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Artifact with ID {update_data['artifact_id']} does not exist."
            )
    for field, val in update_data.items():
        setattr(quest, field, val)
    db.commit()
    db.refresh(quest)
    return quest


@router.delete("/{quest_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a quest")
def delete_quest(quest_id: int, db: Session = Depends(get_db)):
    quest = db.query(Quest).filter(Quest.id == quest_id).first()
    if not quest:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Quest with ID {quest_id} not found."
        )
    db.delete(quest)
    db.commit()
    return None


@router.post("/{quest_id}/complete", response_model=QuestCompleteResponse, summary="Complete a quest mini-game and unlock XP, Smriti Shards, and Artifacts")
def complete_quest(quest_id: int, payload: QuestCompleteRequest, db: Session = Depends(get_db)):
    quest = db.query(Quest).filter(Quest.id == quest_id).first()
    if not quest:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Quest with ID {quest_id} not found."
        )

    explorer = db.query(Explorer).filter(Explorer.id == payload.explorer_id).first()
    if not explorer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Explorer with ID {payload.explorer_id} not found."
        )

    progress = db.query(ExplorerProgress).filter(
        ExplorerProgress.explorer_id == explorer.id,
        ExplorerProgress.quest_id == quest.id,
    ).first()

    now_utc = datetime.now(timezone.utc)
    old_level = explorer.level
    already_completed = progress is not None and progress.status == "COMPLETED"

    if already_completed:
        xp_earned = 0
        shards_earned = 0
        if payload.score > (progress.score or 0):
            progress.score = payload.score
        if payload.notes:
            progress.notes = payload.notes
    else:
        xp_earned = quest.xp_reward
        shards_earned = max(15, round(quest.xp_reward / 5)) + (5 if payload.score >= 95 else 0)
        explorer.xp += xp_earned
        explorer.level = 1 + (explorer.xp // 500)
        explorer.smriti_shards += shards_earned

        if progress is None:
            progress = ExplorerProgress(
                explorer_id=explorer.id,
                quest_id=quest.id,
                status="COMPLETED",
                score=payload.score,
                completed_at=now_utc,
                notes=payload.notes,
            )
            db.add(progress)
        else:
            progress.status = "COMPLETED"
            progress.score = max(progress.score or 0, payload.score)
            progress.completed_at = progress.completed_at or now_utc
            if payload.notes:
                progress.notes = payload.notes

    unlocked_artifact = None
    if quest.artifact_id is not None:
        unlocked_artifact = db.query(Artifact).filter(Artifact.id == quest.artifact_id).first()

    db.commit()
    db.refresh(explorer)
    db.refresh(progress)

    return QuestCompleteResponse(
        quest_id=quest.id,
        explorer_id=explorer.id,
        progress_id=progress.id,
        status=progress.status,
        score=progress.score,
        already_completed=already_completed,
        xp_earned=xp_earned,
        smriti_shards_earned=shards_earned,
        total_xp=explorer.xp,
        total_smriti_shards=explorer.smriti_shards,
        new_level=explorer.level,
        leveled_up=explorer.level > old_level,
        unlocked_artifact=unlocked_artifact,
    )
