import logging
from urllib.parse import urlsplit

from redis.asyncio import Redis

from Configuration.config import settings

logger = logging.getLogger(__name__)


def describeRedisTarget() -> str:
    """Return a credential-free description of the Redis target for logs."""
    try:
        parts = urlsplit(settings.redis_url)
        host = parts.hostname or "unknown"
        port = parts.port or 6379
        db = (parts.path or "").lstrip("/") or "0"
        return f"{parts.scheme}://{host}:{port}/{db}"
    except Exception:
        return "unparseable-redis-url"

_redis: Redis | None = None


def get_redis() -> Redis:
    """Return a singleton async Redis client."""
    global _redis
    if _redis is None:
        _redis = Redis.from_url(
            settings.redis_url,
            decode_responses=True,
            max_connections=20,
            socket_connect_timeout=5,
            socket_timeout=3,
            health_check_interval=30,
        )
    return _redis


async def close_redis() -> None:
    """Close the Redis client on app shutdown."""
    global _redis
    if _redis is not None:
        try:
            await _redis.aclose()
        except Exception:
            logger.warning("⚠️ Failed to close Redis client cleanly", exc_info=True)
        finally:
            _redis = None
