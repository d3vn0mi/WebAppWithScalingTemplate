"""
Email service placeholder.

Replace with your preferred email provider:
- SendGrid: pip install sendgrid
- AWS SES: pip install boto3
- Resend: pip install resend
- SMTP: use built-in smtplib

Example usage:
    await send_email(
        to="user@example.com",
        subject="Welcome!",
        body="Your account has been approved."
    )
"""

import logging

logger = logging.getLogger(__name__)


async def send_email(to: str, subject: str, body: str):
    """Send an email. Currently logs only — implement with your provider."""
    logger.info(f"Email to={to} subject={subject}")
    # TODO: Implement with your preferred email provider
