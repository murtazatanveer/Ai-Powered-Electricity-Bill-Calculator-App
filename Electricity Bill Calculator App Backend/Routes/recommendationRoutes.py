# Routes/recommendationRoutes.py
from fastapi import APIRouter, Depends

from Dependencies.checkBillingCycle import checkBillingCycle
from Dependencies.rateLimiter import rateLimitUid
from Dependencies.verifyAuthToken import verifyToken
from Controllers.recommendationController import handleSmartRecommendation


router = APIRouter(prefix="/smart-recommendation", tags=["Smart Recommendation"])


@router.get(
    "",
    dependencies=[Depends(rateLimitUid("ml_recs", 10, 30, 60)), Depends(checkBillingCycle)],
)
async def smartRecommendation(decoded: dict = Depends(verifyToken)):
    return await handleSmartRecommendation(decoded)