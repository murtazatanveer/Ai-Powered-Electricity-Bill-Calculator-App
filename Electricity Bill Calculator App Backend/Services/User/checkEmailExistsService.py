# Services/User/checkEmailExistsService.py
import asyncio

from Configuration.firebase_client import get_auth


async def emailExists(email: str) -> bool:
    auth = get_auth()
    try:
        await asyncio.to_thread(auth.get_user_by_email, email)
        return True
    except auth.UserNotFoundError:
        return False
