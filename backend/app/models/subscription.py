import enum
import uuid
from datetime import datetime

from sqlmodel import Field, SQLModel

from app.models.user import UserTier


class SubscriptionStatus(str, enum.Enum):
    ACTIVE = "active"
    CANCELED = "canceled"
    PAST_DUE = "past_due"
    INCOMPLETE = "incomplete"


class Subscription(SQLModel, table=True):
    __tablename__ = "subscriptions"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="users.id", index=True)
    stripe_subscription_id: str = Field(unique=True)
    tier: UserTier = Field(default=UserTier.FREE)
    status: SubscriptionStatus = Field(default=SubscriptionStatus.ACTIVE)
    current_period_end: datetime | None = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)
