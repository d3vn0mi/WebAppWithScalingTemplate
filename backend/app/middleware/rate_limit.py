import time

import redis.asyncio as redis
from fastapi import HTTPException, Request, status

from app.config import settings

redis_client = redis.from_url(settings.redis_url, decode_responses=True)

# Rate limits per tier (requests per minute)
TIER_LIMITS = {
    "free": 30,
    "pro": 300,
    "enterprise": 3000,
}


async def check_rate_limit(request: Request, user_id: str, tier: str = "free"):
    limit = TIER_LIMITS.get(tier, TIER_LIMITS["free"])
    key = f"rate_limit:{user_id}:{int(time.time()) // 60}"

    current = await redis_client.incr(key)
    if current == 1:
        await redis_client.expire(key, 60)

    if current > limit:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Rate limit exceeded. Limit: {limit}/min for {tier} tier.",
        )
