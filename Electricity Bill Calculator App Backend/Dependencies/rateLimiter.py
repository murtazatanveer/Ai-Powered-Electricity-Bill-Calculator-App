# Dependencies/rateLimiter.py
import ipaddress
import logging
import math
import time
from collections.abc import Callable

from fastapi import Depends, Request

from Configuration.redis_client import get_redis
from Dependencies.verifyAuthToken import verifyToken
from Utils.responseHelper import AppHTTPException

logger = logging.getLogger(__name__)

OCR_DAILY_GROUP = "ocr_daily"
OCR_DAILY_LIMIT = 25
OCR_DAILY_WINDOW_SECONDS = 86400

RATE_LIMIT_MESSAGE = "Too many requests. Please wait a moment and try again."
OCR_DAILY_LIMIT_MESSAGE = (
    "You have reached your daily limit of 25 bill/meter scans. "
    "Please try again tomorrow."
)

# Atomic Sliding Window Counter:
# KEYS[1] = current window bucket key, KEYS[2] = previous window bucket key
# ARGV[1] = limit, ARGV[2] = windowSeconds, ARGV[3] = prevWeight (1 - elapsed/window)
SLIDING_WINDOW_LUA = """
local prev = tonumber(redis.call("GET", KEYS[2]) or "0")
local curr = tonumber(redis.call("GET", KEYS[1]) or "0")
local limit = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local weight = tonumber(ARGV[3])

local estimated = (prev * weight) + curr
if estimated + 1 > limit then
    return 0
end

local new_curr = redis.call("INCR", KEYS[1])
if new_curr == 1 then
    redis.call("EXPIRE", KEYS[1], window * 2)
end
return 1
"""


def _toIpv4(raw: str) -> str | None:
    """Return dotted IPv4 string, unwrapping ::ffff:x.x.x.x and ::1; None for pure IPv6/invalid."""
    try:
        addr = ipaddress.ip_address(raw.strip())
    except ValueError:
        return None
    if isinstance(addr, ipaddress.IPv4Address):
        return str(addr)
    if addr.ipv4_mapped is not None:
        return str(addr.ipv4_mapped)
    if addr.is_loopback:
        return "127.0.0.1"
    return None


def getClientIp(request: Request) -> str | None:
    """Extract client IPv4 from X-Forwarded-For or request.client.host; returns None if no IPv4."""
    xff = request.headers.get("x-forwarded-for")
    if xff:
        for part in xff.split(","):
            ipv4 = _toIpv4(part)
            if ipv4 is not None:
                return ipv4
    if request.client and request.client.host:
        return _toIpv4(request.client.host)
    return None


def _normalizeEmail(email: str) -> str:
    return email.strip().lower()


async def _checkSlidingWindow(
    group: str,
    dimension: str,
    identifier: str,
    limit: int,
    windowSeconds: int,
) -> tuple[bool, int]:
    """
    Execute the atomic Sliding Window Counter check in Redis.
    Returns (allowed, retryAfterSeconds). Fails open on Redis errors.
    """
    now = time.time()
    currBucket = int(now // windowSeconds)
    prevBucket = currBucket - 1
    elapsedInWindow = now - (currBucket * windowSeconds)
    prevWeight = max(0.0, 1.0 - (elapsedInWindow / windowSeconds))
    retryAfter = max(1, math.ceil(windowSeconds - elapsedInWindow))

    # Place identifier last so IPv6 colons cannot collide with key prefixes
    currKey = f"rl:{group}:{dimension}:{currBucket}:{identifier}"
    prevKey = f"rl:{group}:{dimension}:{prevBucket}:{identifier}"

    try:
        allowed = await get_redis().eval(
            SLIDING_WINDOW_LUA,
            2,
            currKey,
            prevKey,
            limit,
            windowSeconds,
            f"{prevWeight:.6f}",
        )
        return bool(int(allowed)), retryAfter
    except Exception:
        logger.warning(
            "Redis rate-limit check failed for %s:%s; failing open",
            group,
            dimension,
            exc_info=True,
        )
        return True, 0


def _raiseTooManyRequests(retryAfter: int, message: str = RATE_LIMIT_MESSAGE) -> None:
    raise AppHTTPException(
        status_code=429,
        detail=message,
        displayUi=True,
        headers={"Retry-After": str(retryAfter)},
    )


def rateLimitUid(
    group: str,
    uidLimit: int,
    ipLimit: int,
    windowSeconds: int,
    ocrDailyCap: bool = False,
) -> Callable:
    """Hybrid IP + uid sliding-window rate limiter (with optional shared 25/24h Gemini OCR cap)."""
    async def _dependency(
        request: Request,
        decoded: dict = Depends(verifyToken),
    ) -> None:
        clientIp = getClientIp(request)
        uid = str(decoded["uid"]).strip()

        if clientIp is not None:
            ipAllowed, ipRetry = await _checkSlidingWindow(
                group, "ip", clientIp, ipLimit, windowSeconds
            )
            if not ipAllowed:
                _raiseTooManyRequests(ipRetry)

        uidAllowed, uidRetry = await _checkSlidingWindow(
            group, "uid", uid, uidLimit, windowSeconds
        )
        if not uidAllowed:
            _raiseTooManyRequests(uidRetry)

        if ocrDailyCap:
            ocrAllowed, ocrRetry = await _checkSlidingWindow(
                OCR_DAILY_GROUP, "uid", uid, OCR_DAILY_LIMIT, OCR_DAILY_WINDOW_SECONDS
            )
            if not ocrAllowed:
                _raiseTooManyRequests(ocrRetry, OCR_DAILY_LIMIT_MESSAGE)

    return _dependency


def rateLimitAuthEmail(
    group: str,
    emailLimit: int,
    ipLimit: int,
    windowSeconds: int,
) -> Callable:
    """Hybrid IP + email sliding-window rate limiter for authenticated auth routes."""
    async def _dependency(
        request: Request,
        decoded: dict = Depends(verifyToken),
    ) -> None:
        clientIp = getClientIp(request)
        rawEmail = decoded.get("email")
        identifier = (
            _normalizeEmail(rawEmail)
            if isinstance(rawEmail, str) and rawEmail.strip()
            else str(decoded["uid"]).strip()
        )

        if clientIp is not None:
            ipAllowed, ipRetry = await _checkSlidingWindow(
                group, "ip", clientIp, ipLimit, windowSeconds
            )
            if not ipAllowed:
                _raiseTooManyRequests(ipRetry)

        emailAllowed, emailRetry = await _checkSlidingWindow(
            group, "email", identifier, emailLimit, windowSeconds
        )
        if not emailAllowed:
            _raiseTooManyRequests(emailRetry)

    return _dependency


def rateLimitPathEmail(
    group: str,
    emailLimit: int,
    ipLimit: int,
    windowSeconds: int,
) -> Callable:
    """Hybrid IP + email sliding-window rate limiter for public email-path routes."""
    async def _dependency(request: Request) -> None:
        clientIp = getClientIp(request)
        rawEmail = request.path_params.get("email", "")
        identifier = _normalizeEmail(str(rawEmail)) or "unknown"

        if clientIp is not None:
            ipAllowed, ipRetry = await _checkSlidingWindow(
                group, "ip", clientIp, ipLimit, windowSeconds
            )
            if not ipAllowed:
                _raiseTooManyRequests(ipRetry)

        emailAllowed, emailRetry = await _checkSlidingWindow(
            group, "email", identifier, emailLimit, windowSeconds
        )
        if not emailAllowed:
            _raiseTooManyRequests(emailRetry)

    return _dependency


def rateLimitIp(
    group: str,
    ipLimit: int,
    windowSeconds: int,
) -> Callable:
    """IP-only sliding-window rate limiter for public/unauthenticated routes."""
    async def _dependency(request: Request) -> None:
        clientIp = getClientIp(request)
        if clientIp is None:
            return

        ipAllowed, ipRetry = await _checkSlidingWindow(
            group, "ip", clientIp, ipLimit, windowSeconds
        )
        if not ipAllowed:
            _raiseTooManyRequests(ipRetry)

    return _dependency
