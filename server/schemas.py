from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ---------------------------------------------------------
# Artifact Schemas
# ---------------------------------------------------------
class ArtifactBase(BaseModel):
    name: str = Field(..., max_length=150, example="Attention Matrix Prism")
    description: str = Field(..., example="A crystalline prism that illuminates transformer multi-head self-attention paths.")
    rarity: str = Field(default="Common", example="Legendary")
    power_attribute: Optional[str] = Field(None, example="+40% Focus & Parallel Processing")
    icon_url: Optional[str] = Field(None, example="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe")
    lore: Optional[str] = Field(None, example="Forged during the breakthrough discovery of the Attention mechanism.")
    origin_region: Optional[str] = Field(None, example="Warangal, Telangana")
    era: Optional[str] = Field(None, example="1213 CE (Kakatiya Dynasty)")
    material: Optional[str] = Field(None, example="Porous Clay & Sawdust Composite")
    translations: Optional[Dict[str, Any]] = None
    realm_id: Optional[int] = Field(None, example=2)


class ArtifactCreate(ArtifactBase):
    pass


class ArtifactUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    rarity: Optional[str] = None
    power_attribute: Optional[str] = None
    icon_url: Optional[str] = None
    lore: Optional[str] = None
    origin_region: Optional[str] = None
    era: Optional[str] = None
    material: Optional[str] = None
    translations: Optional[Dict[str, Any]] = None
    realm_id: Optional[int] = None


class ArtifactResponse(ArtifactBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


# ---------------------------------------------------------
# Quest Schemas
# ---------------------------------------------------------
class QuestBase(BaseModel):
    realm_id: int = Field(..., example=1)
    title: str = Field(..., max_length=200, example="Decipher the Turing Halting Boundary")
    description: str = Field(..., example="Prove the undecidability of the halting problem using proof by contradiction.")
    objectives: Optional[str] = Field(None, example="1. Formulate Turing machine model\n2. Introduce hypothetical H program\n3. Derive contradiction with program D")
    xp_reward: int = Field(default=100, ge=0, example=250)
    difficulty: str = Field(default="Medium", example="Hard")
    order_index: int = Field(default=1, ge=1, example=1)
    artifact_id: Optional[int] = Field(None, example=1)
    translations: Optional[Dict[str, Any]] = None


class QuestCreate(QuestBase):
    pass


class QuestUpdate(BaseModel):
    realm_id: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    objectives: Optional[str] = None
    xp_reward: Optional[int] = None
    difficulty: Optional[str] = None
    order_index: Optional[int] = None
    artifact_id: Optional[int] = None
    translations: Optional[Dict[str, Any]] = None


class QuestResponse(QuestBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    reward_artifact: Optional[ArtifactResponse] = None


# ---------------------------------------------------------
# Realm Schemas
# ---------------------------------------------------------
class RealmBase(BaseModel):
    name: str = Field(..., max_length=120, example="The Algorithm Archipelago")
    slug: str = Field(..., max_length=120, example="algorithm-archipelago")
    description: str = Field(..., example="A network of islands governed by logic circuits, sorting heuristics, and computational complexity.")
    theme: str = Field(default="Logic & Algorithms", example="Computer Science Fundamentals")
    difficulty_tier: str = Field(default="Novice", example="Novice")
    order_index: int = Field(default=1, ge=1, example=1)
    is_active: bool = Field(default=True)
    banner_url: Optional[str] = Field(None, example="https://images.unsplash.com/photo-1518770660439-4636190af475")
    region: Optional[str] = Field(None, example="Telangana & Andhra Pradesh")
    era: Optional[str] = Field(None, example="1163–1323 CE")
    map_x: Optional[int] = Field(None, example=385)
    map_y: Optional[int] = Field(None, example=555)
    translations: Optional[Dict[str, Any]] = None


class RealmCreate(RealmBase):
    pass


class RealmUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    theme: Optional[str] = None
    difficulty_tier: Optional[str] = None
    order_index: Optional[int] = None
    is_active: Optional[bool] = None
    banner_url: Optional[str] = None
    region: Optional[str] = None
    era: Optional[str] = None
    map_x: Optional[int] = None
    map_y: Optional[int] = None
    translations: Optional[Dict[str, Any]] = None


class RealmResponse(RealmBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    quests: List[QuestResponse] = []


class RealmSummaryResponse(RealmBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    quest_count: int = 0


# ---------------------------------------------------------
# Explorer Progress Schemas
# ---------------------------------------------------------
class ExplorerProgressBase(BaseModel):
    explorer_id: int = Field(..., example=1)
    quest_id: int = Field(..., example=1)
    status: str = Field(default="NOT_STARTED", example="IN_PROGRESS")  # NOT_STARTED, IN_PROGRESS, COMPLETED
    score: int = Field(default=0, ge=0, example=85)
    notes: Optional[str] = Field(None, example="Completed step 2 out of 3")


class ExplorerProgressCreate(ExplorerProgressBase):
    pass


class ExplorerProgressUpdate(BaseModel):
    status: Optional[str] = Field(None, example="COMPLETED")
    score: Optional[int] = Field(None, ge=0, example=100)
    notes: Optional[str] = None
    completed_at: Optional[datetime] = None


class ExplorerProgressResponse(ExplorerProgressBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    quest: Optional[QuestResponse] = None


# ---------------------------------------------------------
# Explorer Schemas
# ---------------------------------------------------------
class ExplorerBase(BaseModel):
    name: str = Field(..., max_length=100, example="Ada Lovelace")
    email: EmailStr = Field(..., example="ada@innovate.org")
    title: str = Field(default="Apprentice Explorer", example="Grand Architect of Algorithms")
    avatar_url: Optional[str] = Field(None, example="https://images.unsplash.com/photo-1534528741775-53994a69daeb")
    level: int = Field(default=1, ge=1, example=12)
    xp: int = Field(default=0, ge=0, example=4850)
    smriti_shards: int = Field(default=0, ge=0, example=640)
    bio: Optional[str] = Field(None, example="Visionary mathematician and first computer programmer.")
    home_state: Optional[str] = Field(None, example="Telangana")


class ExplorerCreate(ExplorerBase):
    pass


class ExplorerUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    title: Optional[str] = None
    avatar_url: Optional[str] = None
    level: Optional[int] = None
    xp: Optional[int] = None
    smriti_shards: Optional[int] = None
    bio: Optional[str] = None
    home_state: Optional[str] = None


class ExplorerResponse(ExplorerBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class ExplorerDetailResponse(ExplorerResponse):
    model_config = ConfigDict(from_attributes=True)

    progress: List[ExplorerProgressResponse] = []


# ---------------------------------------------------------
# Health and Stats Schemas
# ---------------------------------------------------------
class HealthCheckResponse(BaseModel):
    status: str
    database: str
    active_url: str
    table_counts: dict


# ---------------------------------------------------------
# Quest Completion Schemas
# ---------------------------------------------------------
class QuestCompleteRequest(BaseModel):
    explorer_id: int = Field(..., example=1)
    score: int = Field(default=100, ge=0, le=100, example=95)
    notes: Optional[str] = Field(None, example="Solved interactive trial cleanly.")


class QuestCompleteResponse(BaseModel):
    quest_id: int
    explorer_id: int
    progress_id: int
    status: str
    score: int
    already_completed: bool
    xp_earned: int
    smriti_shards_earned: int
    total_xp: int
    total_smriti_shards: int
    new_level: int
    leveled_up: bool
    unlocked_artifact: Optional[ArtifactResponse] = None
