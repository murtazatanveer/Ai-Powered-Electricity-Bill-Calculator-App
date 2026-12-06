import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from Configuration.redisClient import closeRedisClient, redis_client


async def main() -> None:
    try:
        print("--- Testing Connection ---")
        print(f"Ping successful: {await redis_client.ping()}")

        print("--- Testing Write (SET) ---")
        await redis_client.set("test_key", "Hello FastAPI!", ex=60)

        print("--- Testing Read (GET) ---")
        value = await redis_client.get("test_key")
        print(f"Read value: '{value}'")

        if value == "Hello FastAPI!":
            print("SUCCESS: Redis TCP configuration is working.")
        else:
            print("WARNING: The value read does not match the value written.")
    except Exception as e:
        print(f"CONNECTION FAILED: {e}")
    finally:
        await closeRedisClient()


if __name__ == "__main__":
    asyncio.run(main())
