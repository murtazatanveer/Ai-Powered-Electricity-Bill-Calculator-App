# Services/User/addCredentialsService.py
from datetime import datetime, timezone

from google.cloud.firestore_v1.base_query import FieldFilter

from Configuration.firestore_client import get_db
from Utils.firestoreHelpers import docExists, setDoc


async def userExists(uid: str) -> bool:
    """Check if a user document already exists."""
    return await docExists("Users", uid)


async def emailExistsInUsers(email: str) -> bool:
    """Check if a user document with this email already exists in Firestore Users."""
    db = get_db()
    docs = await (
        db.collection("Users")
        .where(filter=FieldFilter("email", "==", email))
        .limit(1)
        .get()
    )
    return len(docs) > 0


async def createUser(uid: str, email: str | None, fullName: str) -> str:
    """
    Create a new user document in Firestore.

    Returns the Firestore document path.
    """
    await setDoc("Users", uid, {
        "fullName": fullName,
        "email": email,
        "createdAt": datetime.now(timezone.utc),
    })

    return f"Users/{uid}"
