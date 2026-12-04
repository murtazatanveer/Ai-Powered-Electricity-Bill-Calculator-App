import logging
from typing import Annotated

from fastapi import Header, HTTPException

from Configuration.firebase_client import get_auth
from Utils.responseHelper import AppHTTPException, SERVER_ERROR_MESSAGE

logger = logging.getLogger(__name__)


def verifyToken(authToken: Annotated[str,Header(...,description="Provide Firebase Auth Id Token")]) -> dict:
    auth=get_auth()
    
    try:
        if not authToken.startswith("Bearer_"):
            raise HTTPException(status_code=401,detail="Invalid authorization header format")
        
        token = authToken.split("Bearer_", 1)[1].strip()

        if not token:
            raise HTTPException(status_code=401,detail="Missing token")

        decoded = auth.verify_id_token(token,check_revoked=True,clock_skew_seconds=25)
        return decoded
    
    except HTTPException:
        raise  

    except auth.ExpiredIdTokenError:
        raise HTTPException(
            status_code=401,
            detail="Token has expired",
        )
    except auth.RevokedIdTokenError:

        raise HTTPException(
            status_code=401,
            detail="Token has been revoked",
        )
    except auth.InvalidIdTokenError:

        raise HTTPException(
            status_code=401,
            detail="Invalid token",
        )
    
    except Exception:
        logger.exception("verifyToken failed")
        raise AppHTTPException(status_code=500, detail=SERVER_ERROR_MESSAGE, displayUi=True)