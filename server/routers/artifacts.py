from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from server.database import get_db
from server.models import Artifact, Realm
from server.schemas import (
    ArtifactCreate,
    ArtifactUpdate,
    ArtifactResponse,
)

router = APIRouter(prefix="/artifacts", tags=["Artifacts"])


@router.get("", response_model=List[ArtifactResponse], summary="List all artifacts with optional filters")
def list_artifacts(
    rarity: Optional[str] = Query(None, description="Filter by rarity (Common, Rare, Epic, Legendary)"),
    realm_id: Optional[int] = Query(None, description="Filter by Realm ID"),
    db: Session = Depends(get_db),
):
    query = db.query(Artifact)
    if rarity:
        query = query.filter(Artifact.rarity.ilike(rarity))
    if realm_id is not None:
        query = query.filter(Artifact.realm_id == realm_id)
    return query.order_by(Artifact.id.asc()).all()


@router.get("/{artifact_id}", response_model=ArtifactResponse, summary="Get artifact details")
def get_artifact(artifact_id: int, db: Session = Depends(get_db)):
    artifact = db.query(Artifact).filter(Artifact.id == artifact_id).first()
    if not artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Artifact with ID {artifact_id} not found."
        )
    return artifact


@router.post("", response_model=ArtifactResponse, status_code=status.HTTP_201_CREATED, summary="Create a new artifact")
def create_artifact(payload: ArtifactCreate, db: Session = Depends(get_db)):
    existing = db.query(Artifact).filter(Artifact.name == payload.name).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Artifact with name '{payload.name}' already exists."
        )
    if payload.realm_id is not None:
        realm = db.query(Realm).filter(Realm.id == payload.realm_id).first()
        if not realm:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Realm with ID {payload.realm_id} does not exist."
            )
    artifact = Artifact(**payload.model_dump())
    db.add(artifact)
    db.commit()
    db.refresh(artifact)
    return artifact


@router.put("/{artifact_id}", response_model=ArtifactResponse, summary="Update artifact details")
def update_artifact(artifact_id: int, payload: ArtifactUpdate, db: Session = Depends(get_db)):
    artifact = db.query(Artifact).filter(Artifact.id == artifact_id).first()
    if not artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Artifact with ID {artifact_id} not found."
        )
    update_data = payload.model_dump(exclude_unset=True)
    if "name" in update_data and update_data["name"] != artifact.name:
        existing = db.query(Artifact).filter(Artifact.name == update_data["name"]).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Artifact with name '{update_data['name']}' already exists."
            )
    if "realm_id" in update_data and update_data["realm_id"] is not None:
        realm = db.query(Realm).filter(Realm.id == update_data["realm_id"]).first()
        if not realm:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Realm with ID {update_data['realm_id']} does not exist."
            )
    for field, val in update_data.items():
        setattr(artifact, field, val)
    db.commit()
    db.refresh(artifact)
    return artifact


@router.delete("/{artifact_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete an artifact")
def delete_artifact(artifact_id: int, db: Session = Depends(get_db)):
    artifact = db.query(Artifact).filter(Artifact.id == artifact_id).first()
    if not artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Artifact with ID {artifact_id} not found."
        )
    db.delete(artifact)
    db.commit()
    return None
