from app.middleware.feature_gate import TIER_HIERARCHY
from app.models.user import UserTier


def test_tier_hierarchy():
    assert TIER_HIERARCHY[UserTier.FREE] < TIER_HIERARCHY[UserTier.PRO]
    assert TIER_HIERARCHY[UserTier.PRO] < TIER_HIERARCHY[UserTier.ENTERPRISE]
