import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.api.deps import get_admin_user
from app.database import get_session
from app.models.user import ApprovedEmail, User, UserRole

router = APIRouter(prefix="/api/admin", tags=["admin"])


class ApproveEmailRequest(BaseModel):
    email: str


class ChangeRoleRequest(BaseModel):
    role: str


@router.get("/users")
async def list_users(
    admin: User = Depends(get_admin_user),
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(select(User).order_by(User.created_at.desc()))
    users = result.scalars().all()
    return [
        {
            "id": str(u.id),
            "email": u.email,
            "name": u.name,
            "role": u.role.value,
            "tier": u.tier.value,
            "is_approved": u.is_approved,
            "created_at": u.created_at.isoformat(),
        }
        for u in users
    ]


@router.patch("/users/{user_id}/approve")
async def approve_user(
    user_id: uuid.UUID,
    admin: User = Depends(get_admin_user),
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_approved = True
    await session.commit()
    return {"message": f"User {user.email} approved"}


@router.patch("/users/{user_id}/role")
async def change_role(
    user_id: uuid.UUID,
    body: ChangeRoleRequest,
    admin: User = Depends(get_admin_user),
    session: AsyncSession = Depends(get_session),
):
    try:
        new_role = UserRole(body.role)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid role")

    result = await session.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.role = new_role
    await session.commit()
    return {"message": f"User {user.email} role changed to {new_role.value}"}


@router.post("/approved-emails", status_code=201)
async def add_approved_email(
    body: ApproveEmailRequest,
    admin: User = Depends(get_admin_user),
    session: AsyncSession = Depends(get_session),
):
    email = body.email.lower()

    # Check if already exists
    result = await session.execute(
        select(ApprovedEmail).where(ApprovedEmail.email == email)
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already approved")

    approved = ApprovedEmail(email=email, added_by=admin.id)
    session.add(approved)
    await session.commit()
    return {"message": f"Email {email} added to approved list"}


@router.get("/approved-emails")
async def list_approved_emails(
    admin: User = Depends(get_admin_user),
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(
        select(ApprovedEmail).order_by(ApprovedEmail.created_at.desc())
    )
    emails = result.scalars().all()
    return [
        {
            "id": str(e.id),
            "email": e.email,
            "created_at": e.created_at.isoformat(),
        }
        for e in emails
    ]


@router.delete("/approved-emails/{email_id}")
async def remove_approved_email(
    email_id: uuid.UUID,
    admin: User = Depends(get_admin_user),
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(
        select(ApprovedEmail).where(ApprovedEmail.id == email_id)
    )
    email_entry = result.scalar_one_or_none()
    if not email_entry:
        raise HTTPException(status_code=404, detail="Approved email not found")

    await session.delete(email_entry)
    await session.commit()
    return {"message": f"Email {email_entry.email} removed from approved list"}
