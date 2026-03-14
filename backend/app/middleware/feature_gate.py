from functools import wraps

from fastapi import HTTPException, status

from app.models.user import User, UserTier

# Define tier hierarchy for comparison
TIER_HIERARCHY = {
    UserTier.FREE: 0,
    UserTier.PRO: 1,
    UserTier.ENTERPRISE: 2,
}


def require_tier(minimum_tier: str):
    """Dependency factory that checks if the user meets the minimum tier requirement."""

    def tier_checker(user: User) -> User:
        required_level = TIER_HIERARCHY.get(UserTier(minimum_tier), 0)
        user_level = TIER_HIERARCHY.get(user.tier, 0)

        if user_level < required_level:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"This feature requires {minimum_tier} tier or higher. "
                f"Current tier: {user.tier.value}",
            )
        return user

    return tier_checker
