from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_approved_user
from app.database import get_session
from app.models.user import User

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/me")
async def get_profile(user: User = Depends(get_approved_user)):
    return {
        "id": str(user.id),
        "email": user.email,
        "name": user.name,
        "avatar_url": user.avatar_url,
        "role": user.role.value,
        "tier": user.tier.value,
        "is_approved": user.is_approved,
        "created_at": user.created_at.isoformat(),
    }
