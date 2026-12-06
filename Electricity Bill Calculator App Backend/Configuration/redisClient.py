from redis.asyncio import Redis

from Configuration.config import settings

redis_client = Redis.from_url(settings.redis_url, decode_responses=True)


async def closeRedisClient() -> None:
    await redis_client.aclose()
