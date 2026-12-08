# Services/BillData/getBillDataService.py
import json
import logging

from Configuration.redis_client import get_redis
from Utils.firestoreHelpers import getDoc

logger = logging.getLogger(__name__)

BILL_DATA_TTL_SECONDS = 21600


def _billDataCacheKey(uid: str) -> str:
    return f"bill_data:{uid}"


async def getBillData(uid: str, bypassCache: bool = False) -> dict | None:
    """
    Fetch the BillData document for a user using Redis Cache-Aside (6-hour TTL).
    Pass bypassCache=True in read-modify-write mutation flows to read directly from Firestore.
    Never caches None. Fails open to Firestore on Redis errors.
    """
    cacheKey = _billDataCacheKey(uid)

    if not bypassCache:
        try:
            cached = await get_redis().get(cacheKey)
            if cached is not None:
                return json.loads(cached)
        except Exception:
            logger.warning("Redis read failed for %s; falling back to Firestore", cacheKey, exc_info=True)

    billData = await getDoc("BillData", uid)
    if billData is None:
        return None

    for key, value in billData.items():
        if hasattr(value, "isoformat"):
            billData[key] = value.isoformat()

    if not bypassCache:
        try:
            await get_redis().set(cacheKey, json.dumps(billData), ex=BILL_DATA_TTL_SECONDS)
        except Exception:
            logger.warning("Redis write failed for %s; continuing with Firestore data", cacheKey, exc_info=True)

    return billData


async def invalidateBillDataCache(uid: str) -> None:
    """Delete cached BillData/{uid} from Redis after a successful Firestore write."""
    cacheKey = _billDataCacheKey(uid)
    try:
        await get_redis().delete(cacheKey)
    except Exception:
        logger.warning("Redis delete failed for %s", cacheKey, exc_info=True)
