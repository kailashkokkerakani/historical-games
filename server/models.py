from datetime import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    JSON,
    func
)
from sqlalchemy.orm import relationship
from server.database import Base


class Explorer(Base):
    __tablename__ = "explorers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    title = Column(String(100), default="Apprentice Explorer")
    avatar_url = Column(String(500), nullable=True)
    level = Column(Integer, default=1, nullable=False)
    xp = Column(Integer, default=0, nullable=False)
    smriti_shards = Column(Integer, default=0, nullable=False)
    bio = Column(Text, nullable=True)
    home_state = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    progress = relationship("ExplorerProgress", back_populates="explorer", cascade="all, delete-orphan")


class Realm(Base):
    __tablename__ = "realms"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)
    slug = Column(String(120), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=False)
    theme = Column(String(60), default="Innovation", nullable=False)
    difficulty_tier = Column(String(50), default="Novice", nullable=False)  # Novice, Intermediate, Advanced, Master
    order_index = Column(Integer, default=1, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    banner_url = Column(String(500), nullable=True)
    region = Column(String(150), nullable=True)
    era = Column(String(100), nullable=True)
    map_x = Column(Integer, nullable=True)
    map_y = Column(Integer, nullable=True)
    translations = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    quests = relationship("Quest", back_populates="realm", cascade="all, delete-orphan", order_by="Quest.order_index")
    artifacts = relationship("Artifact", back_populates="realm")


class Artifact(Base):
    __tablename__ = "artifacts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), unique=True, nullable=False)
    description = Column(Text, nullable=False)
    rarity = Column(String(50), default="Common", nullable=False)  # Common, Rare, Epic, Legendary
    power_attribute = Column(String(100), nullable=True)
    icon_url = Column(String(500), nullable=True)
    lore = Column(Text, nullable=True)
    origin_region = Column(String(150), nullable=True)
    era = Column(String(100), nullable=True)
    material = Column(String(100), nullable=True)
    translations = Column(JSON, nullable=True)
    realm_id = Column(Integer, ForeignKey("realms.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    realm = relationship("Realm", back_populates="artifacts")
    quest_rewards = relationship("Quest", back_populates="reward_artifact")


class Quest(Base):
    __tablename__ = "quests"

    id = Column(Integer, primary_key=True, index=True)
    realm_id = Column(Integer, ForeignKey("realms.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    objectives = Column(Text, nullable=True)
    xp_reward = Column(Integer, default=100, nullable=False)
    difficulty = Column(String(50), default="Medium", nullable=False)  # Easy, Medium, Hard, Legendary
    order_index = Column(Integer, default=1, nullable=False)
    artifact_id = Column(Integer, ForeignKey("artifacts.id", ondelete="SET NULL"), nullable=True)
    translations = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    realm = relationship("Realm", back_populates="quests")
    reward_artifact = relationship("Artifact", back_populates="quest_rewards")
    progress_records = relationship("ExplorerProgress", back_populates="quest", cascade="all, delete-orphan")


class ExplorerProgress(Base):
    __tablename__ = "explorer_progress"

    id = Column(Integer, primary_key=True, index=True)
    explorer_id = Column(Integer, ForeignKey("explorers.id", ondelete="CASCADE"), nullable=False, index=True)
    quest_id = Column(Integer, ForeignKey("quests.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(String(50), default="NOT_STARTED", nullable=False)  # NOT_STARTED, IN_PROGRESS, COMPLETED
    score = Column(Integer, default=0, nullable=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    explorer = relationship("Explorer", back_populates="progress")
    quest = relationship("Quest", back_populates="progress_records")

    __table_args__ = (
        UniqueConstraint("explorer_id", "quest_id", name="uq_explorer_quest"),
    )
