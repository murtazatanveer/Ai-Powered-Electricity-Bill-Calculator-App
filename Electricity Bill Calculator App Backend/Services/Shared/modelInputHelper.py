# Services/Shared/modelInputHelper.py
import json
import logging

from Configuration.redis_client import get_redis
from Utils.firestoreHelpers import docExists, getDoc

logger = logging.getLogger(__name__)

MODEL_INPUTS_TTL_SECONDS = 86400


def _modelInputCacheKey(uid: str) -> str:
    return f"model_inputs:{uid}"


async def modelInputExists(uid: str) -> bool:
    return await docExists("ModelInputs", uid)


async def getModelInput(uid: str) -> dict | None:
    """
    Fetch ModelInputs/{uid} using Redis Cache-Aside (24-hour TTL).
    Normalizes Firestore timestamps to ISO strings, never caches None,
    and fails open to Firestore on Redis errors.
    """
    cacheKey = _modelInputCacheKey(uid)

    try:
        cached = await get_redis().get(cacheKey)
        if cached is not None:
            return json.loads(cached)
    except Exception:
        logger.warning("Redis read failed for %s; falling back to Firestore", cacheKey, exc_info=True)

    modelInput = await getDoc("ModelInputs", uid)
    if modelInput is None:
        return None

    for key, value in modelInput.items():
        if hasattr(value, "isoformat"):
            modelInput[key] = value.isoformat()

    try:
        await get_redis().set(cacheKey, json.dumps(modelInput), ex=MODEL_INPUTS_TTL_SECONDS)
    except Exception:
        logger.warning("Redis write failed for %s; continuing with Firestore data", cacheKey, exc_info=True)

    return modelInput


async def invalidateModelInputCache(uid: str) -> None:
    """Delete cached ModelInputs/{uid} from Redis after a successful Firestore write."""
    cacheKey = _modelInputCacheKey(uid)
    try:
        await get_redis().delete(cacheKey)
    except Exception:
        logger.warning("Redis delete failed for %s", cacheKey, exc_info=True)
