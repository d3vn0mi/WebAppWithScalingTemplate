from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.api.deps import get_approved_user
from app.config import settings
from app.database import get_session
from app.models.subscription import Subscription, SubscriptionStatus
from app.models.user import User, UserTier
from app.services import stripe_service

router = APIRouter(prefix="/api/billing", tags=["billing"])

PRICE_TO_TIER = {}


def _init_price_map():
    if settings.stripe_price_id_pro:
        PRICE_TO_TIER[settings.stripe_price_id_pro] = UserTier.PRO
    if settings.stripe_price_id_enterprise:
        PRICE_TO_TIER[settings.stripe_price_id_enterprise] = UserTier.ENTERPRISE


class CheckoutRequest(BaseModel):
    tier: str


@router.post("/create-checkout")
async def create_checkout(
    body: CheckoutRequest,
    user: User = Depends(get_approved_user),
    session: AsyncSession = Depends(get_session),
):
    _init_price_map()

    price_map = {
        "pro": settings.stripe_price_id_pro,
        "enterprise": settings.stripe_price_id_enterprise,
    }
    price_id = price_map.get(body.tier)
    if not price_id:
        raise HTTPException(status_code=400, detail="Invalid tier")

    # Create Stripe customer if needed
    if not user.stripe_customer_id:
        customer_id = await stripe_service.create_customer(user.email, user.name)
        user.stripe_customer_id = customer_id
        await session.commit()

    checkout_url = await stripe_service.create_checkout_session(
        customer_id=user.stripe_customer_id,
        price_id=price_id,
        success_url=f"{settings.app_url}/dashboard?checkout=success",
        cancel_url=f"{settings.app_url}/pricing?checkout=canceled",
    )
    return {"url": checkout_url}


@router.post("/create-portal")
async def create_portal(
    user: User = Depends(get_approved_user),
):
    if not user.stripe_customer_id:
        raise HTTPException(status_code=400, detail="No billing account found")

    portal_url = await stripe_service.create_portal_session(
        customer_id=user.stripe_customer_id,
        return_url=f"{settings.app_url}/dashboard",
    )
    return {"url": portal_url}


@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    session: AsyncSession = Depends(get_session),
):
    _init_price_map()
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature", "")

    try:
        event = stripe_service.construct_webhook_event(payload, sig_header)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    if event["type"] == "checkout.session.completed":
        stripe_session = event["data"]["object"]
        customer_id = stripe_session["customer"]
        subscription_id = stripe_session.get("subscription")

        if subscription_id:
            # Find user by stripe customer ID
            result = await session.execute(
                select(User).where(User.stripe_customer_id == customer_id)
            )
            user = result.scalar_one_or_none()
            if user:
                # Get subscription details from Stripe
                import stripe

                stripe.api_key = settings.stripe_secret_key
                sub = stripe.Subscription.retrieve(subscription_id)
                price_id = sub["items"]["data"][0]["price"]["id"]
                tier = PRICE_TO_TIER.get(price_id, UserTier.PRO)

                # Update user tier
                user.tier = tier

                # Create/update subscription record
                sub_record = Subscription(
                    user_id=user.id,
                    stripe_subscription_id=subscription_id,
                    tier=tier,
                    status=SubscriptionStatus.ACTIVE,
                )
                session.add(sub_record)
                await session.commit()

    elif event["type"] == "customer.subscription.updated":
        sub_data = event["data"]["object"]
        subscription_id = sub_data["id"]
        status_str = sub_data["status"]

        result = await session.execute(
            select(Subscription).where(
                Subscription.stripe_subscription_id == subscription_id
            )
        )
        sub_record = result.scalar_one_or_none()
        if sub_record:
            status_map = {
                "active": SubscriptionStatus.ACTIVE,
                "canceled": SubscriptionStatus.CANCELED,
                "past_due": SubscriptionStatus.PAST_DUE,
                "incomplete": SubscriptionStatus.INCOMPLETE,
            }
            sub_record.status = status_map.get(status_str, SubscriptionStatus.ACTIVE)

            if status_str == "canceled":
                user_result = await session.execute(
                    select(User).where(User.id == sub_record.user_id)
                )
                user = user_result.scalar_one_or_none()
                if user:
                    user.tier = UserTier.FREE

            await session.commit()

    elif event["type"] == "customer.subscription.deleted":
        sub_data = event["data"]["object"]
        subscription_id = sub_data["id"]

        result = await session.execute(
            select(Subscription).where(
                Subscription.stripe_subscription_id == subscription_id
            )
        )
        sub_record = result.scalar_one_or_none()
        if sub_record:
            sub_record.status = SubscriptionStatus.CANCELED

            user_result = await session.execute(
                select(User).where(User.id == sub_record.user_id)
            )
            user = user_result.scalar_one_or_none()
            if user:
                user.tier = UserTier.FREE

            await session.commit()

    return {"status": "ok"}


@router.get("/subscription")
async def get_subscription(
    user: User = Depends(get_approved_user),
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(
        select(Subscription)
        .where(Subscription.user_id == user.id)
        .order_by(Subscription.created_at.desc())
    )
    sub = result.scalar_one_or_none()

    return {
        "tier": user.tier.value,
        "subscription": (
            {
                "id": str(sub.id),
                "status": sub.status.value,
                "current_period_end": (
                    sub.current_period_end.isoformat()
                    if sub.current_period_end
                    else None
                ),
            }
            if sub
            else None
        ),
    }
