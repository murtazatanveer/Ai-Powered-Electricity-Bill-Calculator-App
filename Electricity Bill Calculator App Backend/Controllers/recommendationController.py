# Controllers/recommendationController.py
from fastapi.responses import JSONResponse

from Services.Recommendation.smartRecommendationService import generateSmartRecommendation
from Utils.responseHelper import errorResponse, serverErrorResponse, successResponse


async def handleSmartRecommendation(decoded: dict) -> JSONResponse:
    try:
        uid = decoded["uid"]

        recommendation, reason = await generateSmartRecommendation(uid)
        if recommendation is None:
            if reason == "bill_data_missing":
                return errorResponse(409, "Bill Data does not exist")
            if reason == "same_day":
                return errorResponse(
                    404,
                    "We're still learning your electricity usage patterns. Check back in a few days for personalized recommendations.",
                    displayUi=True,
                )
            return errorResponse(
                404,
                "No meter readings are available for your current monthly cycle. Please add a meter reading to continue.",
                displayUi=True,
            )

        return successResponse(
            200,
            "Smart recommendation generated successfully",
            data=recommendation,
        )
    except Exception:
        return serverErrorResponse("handleSmartRecommendation failed")