from urllib.parse import urlencode

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.api.deps import get_current_user
from app.config import settings
from app.database import get_session
from app.models.user import ApprovedEmail, User, UserRole
from app.services.auth_service import (
    create_access_token,
    get_github_user_info,
    get_google_user_info,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.get("/login/github")
async def login_github():
    params = urlencode(
        {
            "client_id": settings.github_client_id,
            "redirect_uri": f"{settings.app_url}/api/auth/callback/github",
            "scope": "user:email",
        }
    )
    return RedirectResponse(f"https://github.com/login/oauth/authorize?{params}")


@router.get("/login/google")
async def login_google():
    params = urlencode(
        {
            "client_id": settings.google_client_id,
            "redirect_uri": f"{settings.app_url}/api/auth/callback/google",
            "response_type": "code",
            "scope": "openid email profile",
            "access_type": "offline",
        }
    )
    return RedirectResponse(
        f"https://accounts.google.com/o/oauth2/v2/auth?{params}"
    )


async def _handle_oauth_callback(
    user_info: dict | None, session: AsyncSession
) -> RedirectResponse:
    if user_info is None or not user_info.get("email"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to get user info from OAuth provider",
        )

    email = user_info["email"].lower()

    # Check if user already exists
    result = await session.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    # Check if email is pre-approved
    approved_result = await session.execute(
        select(ApprovedEmail).where(ApprovedEmail.email == email)
    )
    is_pre_approved = approved_result.scalar_one_or_none() is not None

    # Check if this is the first admin
    is_first_admin = email == settings.first_admin_email.lower()

    if user is None:
        user = User(
            email=email,
            name=user_info.get("name", ""),
            avatar_url=user_info.get("avatar_url", ""),
            oauth_provider=user_info.get("provider", ""),
            oauth_id=user_info.get("oauth_id", ""),
            is_approved=is_pre_approved or is_first_admin,
            role=UserRole.ADMIN if is_first_admin else UserRole.USER,
        )
        session.add(user)
    else:
        # Update profile info from OAuth
        user.name = user_info.get("name", user.name)
        user.avatar_url = user_info.get("avatar_url", user.avatar_url)
        if is_pre_approved and not user.is_approved:
            user.is_approved = True

    await session.commit()
    await session.refresh(user)

    # Create JWT
    token = create_access_token(
        {
            "sub": str(user.id),
            "email": user.email,
            "role": user.role.value,
            "tier": user.tier.value,
            "is_approved": user.is_approved,
        }
    )

    # Redirect to frontend with token
    return RedirectResponse(f"{settings.app_url}/auth/callback?token={token}")


@router.get("/callback/github")
async def callback_github(code: str, session: AsyncSession = Depends(get_session)):
    user_info = await get_github_user_info(code)
    return await _handle_oauth_callback(user_info, session)


@router.get("/callback/google")
async def callback_google(code: str, session: AsyncSession = Depends(get_session)):
    user_info = await get_google_user_info(code)
    return await _handle_oauth_callback(user_info, session)


@router.get("/me")
async def get_me(user: User = Depends(get_current_user)):
    return {
        "id": str(user.id),
        "email": user.email,
        "name": user.name,
        "avatar_url": user.avatar_url,
        "role": user.role.value,
        "tier": user.tier.value,
        "is_approved": user.is_approved,
    }
