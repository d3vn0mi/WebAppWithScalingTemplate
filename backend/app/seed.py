"""
Seed script to create initial admin user and approved emails.
Run with: docker compose exec backend python -m app.seed
"""

import asyncio

from sqlmodel import select

from app.config import settings
from app.database import async_session, init_db
from app.models.user import ApprovedEmail


async def seed():
    await init_db()

    async with async_session() as session:
        # Add first admin email to approved list
        result = await session.execute(
            select(ApprovedEmail).where(
                ApprovedEmail.email == settings.first_admin_email.lower()
            )
        )
        if not result.scalar_one_or_none():
            approved = ApprovedEmail(email=settings.first_admin_email.lower())
            session.add(approved)
            await session.commit()
            print(f"Added {settings.first_admin_email} to approved emails")
        else:
            print(f"{settings.first_admin_email} already in approved emails")

        print("Seed complete!")


if __name__ == "__main__":
    asyncio.run(seed())
