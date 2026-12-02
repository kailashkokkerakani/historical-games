from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from server.database import get_db
from server.models import Realm, Quest
from server.schemas import (
    RealmCreate,
    RealmUpdate,
    RealmResponse,
    RealmSummaryResponse,
)

router = APIRouter(prefix="/realms", tags=["Realms"])


@router.get("", response_model=List[RealmResponse], summary="List all realms with their nested quests")
def list_realms(
    active_only: bool = Query(False, description="Filter for active realms only"),
    db: Session = Depends(get_db),
):
    query = db.query(Realm)
    if active_only:
        query = query.filter(Realm.is_active == True)
    return query.order_by(Realm.order_index.asc()).all()


@router.get("/summary", response_model=List[RealmSummaryResponse], summary="List realms with quest counts")
def list_realms_summary(db: Session = Depends(get_db)):
    realms = db.query(Realm).order_by(Realm.order_index.asc()).all()
    results = []
    for r in realms:
        count = db.query(func.count(Quest.id)).filter(Quest.realm_id == r.id).scalar() or 0
        summary_item = RealmSummaryResponse(
            id=r.id,
            name=r.name,
            slug=r.slug,
            description=r.description,
            theme=r.theme,
            difficulty_tier=r.difficulty_tier,
            order_index=r.order_index,
            is_active=r.is_active,
            banner_url=r.banner_url,
            region=r.region,
            era=r.era,
            map_x=r.map_x,
            map_y=r.map_y,
            translations=r.translations,
            created_at=r.created_at,
            quest_count=count
        )
        results.append(summary_item)
    return results


@router.get("/{realm_id}", response_model=RealmResponse, summary="Get realm details with quests")
def get_realm(realm_id: int, db: Session = Depends(get_db)):
    realm = db.query(Realm).filter(Realm.id == realm_id).first()
    if not realm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Realm with ID {realm_id} not found."
        )
    return realm


@router.post("", response_model=RealmResponse, status_code=status.HTTP_201_CREATED, summary="Create a new realm")
def create_realm(payload: RealmCreate, db: Session = Depends(get_db)):
    existing_name = db.query(Realm).filter(Realm.name == payload.name).first()
    if existing_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Realm named '{payload.name}' already exists."
        )
    existing_slug = db.query(Realm).filter(Realm.slug == payload.slug).first()
    if existing_slug:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Realm with slug '{payload.slug}' already exists."
        )
    realm = Realm(**payload.model_dump())
    db.add(realm)
    db.commit()
    db.refresh(realm)
    return realm


@router.put("/{realm_id}", response_model=RealmResponse, summary="Update realm details")
def update_realm(realm_id: int, payload: RealmUpdate, db: Session = Depends(get_db)):
    realm = db.query(Realm).filter(Realm.id == realm_id).first()
    if not realm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Realm with ID {realm_id} not found."
        )
    update_data = payload.model_dump(exclude_unset=True)
    if "slug" in update_data and update_data["slug"] != realm.slug:
        existing = db.query(Realm).filter(Realm.slug == update_data["slug"]).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Slug '{update_data['slug']}' is already in use."
            )
    for field, val in update_data.items():
        setattr(realm, field, val)
    db.commit()
    db.refresh(realm)
    return realm


@router.delete("/{realm_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a realm")
def delete_realm(realm_id: int, db: Session = Depends(get_db)):
    realm = db.query(Realm).filter(Realm.id == realm_id).first()
    if not realm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Realm with ID {realm_id} not found."
        )
    db.delete(realm)
    db.commit()
    return None
