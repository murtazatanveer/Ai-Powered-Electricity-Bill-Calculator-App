# Services/BillCalculation/getTariffRatesService.py
import json
import logging

from Configuration.config import settings
from Configuration.redis_client import get_redis
from Utils.firestoreHelpers import getDoc

logger = logging.getLogger(__name__)

TARIFF_RATES_TTL_SECONDS = 86400
TARIFF_RATES_CACHE_KEY = f"tariff_rates:{settings.tariff_data_document_id}"


async def getTariffRates() -> dict | None:
    """Fetch tariff rates using Redis Cache-Aside (1-day TTL), failing open to Firestore."""
    # 1) Try Redis cache first
    try:
        cached = await get_redis().get(TARIFF_RATES_CACHE_KEY)
        if cached is not None:
            return json.loads(cached)
    except Exception:
        logger.warning("Redis read failed for %s; falling back to Firestore", TARIFF_RATES_CACHE_KEY, exc_info=True)

    # 2) Cache miss -> query Firestore
    tariffData = await getDoc("TariffRates", settings.tariff_data_document_id)
    if tariffData is None:
        return None

    for key, value in tariffData.items():
        if hasattr(value, "isoformat"):
            tariffData[key] = value.isoformat()

    # 3) Store in Redis with 1-day TTL (fail-open on write errors)
    try:
        await get_redis().set(
            TARIFF_RATES_CACHE_KEY,
            json.dumps(tariffData),
            ex=TARIFF_RATES_TTL_SECONDS,
        )
    except Exception:
        logger.warning("Redis write failed for %s; continuing with Firestore data", TARIFF_RATES_CACHE_KEY, exc_info=True)

    return tariffData


async def invalidateTariffRatesCache() -> None:
    """Delete cached tariff rates from Redis after a Firestore update."""
    try:
        await get_redis().delete(TARIFF_RATES_CACHE_KEY)
        logger.info("Invalidated Redis cache key %s", TARIFF_RATES_CACHE_KEY)
    except Exception:
        logger.warning("Redis delete failed for %s", TARIFF_RATES_CACHE_KEY, exc_info=True)
