import enum
import uuid
from datetime import datetime

from sqlmodel import Field, SQLModel


class UserRole(str, enum.Enum):
    USER = "user"
    ADMIN = "admin"


class UserTier(str, enum.Enum):
    FREE = "free"
    PRO = "pro"
    ENTERPRISE = "enterprise"


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    email: str = Field(unique=True, index=True)
    name: str = ""
    avatar_url: str = ""
    oauth_provider: str = ""  # "github" or "google"
    oauth_id: str = ""
    role: UserRole = Field(default=UserRole.USER)
    is_approved: bool = Field(default=False)
    tier: UserTier = Field(default=UserTier.FREE)
    stripe_customer_id: str | None = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class ApprovedEmail(SQLModel, table=True):
    __tablename__ = "approved_emails"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    email: str = Field(unique=True, index=True)
    added_by: uuid.UUID | None = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)
