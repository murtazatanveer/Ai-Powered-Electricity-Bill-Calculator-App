# Controllers/billDataController.py
# from pathlib import Path

from datetime import datetime

from fastapi import UploadFile
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from Configuration.gemini_client import extract_from_image
from Dependencies.checkBillingCycle import (
    PKT,
    getCycleEndDate,
    getPassedBillingMonths,
)
from Models.billDataModels import BillData, ManualMonthCycleEntry
from Services.BillCalculation.getTariffRatesService import getTariffRates
from Services.BillData.imageCycleUpdateService import (
    buildImageCyclePrompt,
    buildUpdatedCycleDataFromImage,
)
from Services.BillData.manualCycleUpdateService import (
    applyManualCycleUpdate,
    buildUpdatedCycleData,
)
from Prompts.billExtractionPrompt import BILL_EXTRACTION_PROMPT
from Services.BillData.getBillDataService import getBillData
from Services.BillData.setBillDataService import (
    billDataExists,
    replaceBillData,
    saveBillData,
    validateBillMonth,
    validateStatusRules,
)
from Utils.extractJson import extractJSON
from Utils.imageValidator import validateImageUpload
from Utils.responseHelper import errorResponse, serverErrorResponse, successResponse


async def handleBillData(
    billImage: UploadFile,
    disco: str,
    status: str,
    meterPhase: str,
    decoded: dict,
    oneYearPassed: bool = False,
) -> JSONResponse:
    try:
        uid = decoded["uid"]
        existingBillData = None

        # 0) Pre-OCR existence check (avoids spending Gemini OCR quota)
        if oneYearPassed:
            existingBillData = await getBillData(uid, bypassCache=True)
            if existingBillData is None:
                return errorResponse(
                    404,
                    "No existing bill data found to update.",
                )
            existingReadingDate = existingBillData.get("readingDate")
            existingHistory = existingBillData.get("billingHistory")
            latestMonth = (
                existingHistory[0].get("month")
                if isinstance(existingHistory, list) and existingHistory and isinstance(existingHistory[0], dict)
                else None
            )
            try:
                if existingReadingDate is None or not isinstance(latestMonth, str):
                    raise ValueError("Missing cycle fields")
                cycleEndDate = getCycleEndDate(int(existingReadingDate), latestMonth)
                monthsPassed, _ = getPassedBillingMonths(
                    int(existingReadingDate), cycleEndDate, datetime.now(PKT).date()
                )
            except (TypeError, ValueError):
                monthsPassed = 0

            if monthsPassed < 12:
                return errorResponse(
                    403,
                    "One year has not passed since your last billing cycle.",
                    displayUi=True,
                )
        elif await billDataExists(uid):
            return errorResponse(409, "Bill Data Already Exists")

        # 1) Validate uploaded image (type, non-empty, size)
        imageBytes, errRes = await validateImageUpload(
            billImage,
            "Unable to verify this bill image. Please upload a valid, clearly visible electricity bill.",
        )
        if errRes is not None:
            return errRes

        # 4) Send to Gemini
        rawRes = await extract_from_image(
            image_bytes=imageBytes,
            prompt=BILL_EXTRACTION_PROMPT,
            mime_type=billImage.content_type,
        )

        # 5) Extract JSON
        billData = extractJSON(rawRes)

        if not isinstance(billData, dict) or not billData.get("success"):
            message = (
                billData.get("message", "Unable to verify this bill image. Please upload a valid, clearly visible electricity bill.")
                if isinstance(billData, dict)
                else "Unable to verify this bill image. Please upload a valid, clearly visible electricity bill."
            )
            return errorResponse(422, message, displayUi=True)

        # 6) Bill month validation
        # ok, err = validateBillMonth(billData)
        # if not ok:
        #     return errorResponse(422, err,displayUi=True)

        # 6b) Consumer ID match check when replacing after 1+ year
        if oneYearPassed:
            storedConsumerId = str(existingBillData.get("consumerId") or "").strip()
            extractedConsumerId = str(billData.get("consumerId") or "").strip()
            if not storedConsumerId or not extractedConsumerId or storedConsumerId != extractedConsumerId:
                return errorResponse(
                    422,
                    "The uploaded bill's Consumer ID does not match your existing account's Consumer ID.",
                    displayUi=True,
                )

        # 7) Status / phase / consumption validation
        ok, err = validateStatusRules(billData, status, meterPhase)
        if not ok:
            return errorResponse(422, err, displayUi=True)

        # 8) Build model and persist
        previousReadings = list(billData.get("previousReadings") or [])
        currentBill = billData.get("currentBillDetails")
        if currentBill:
            previousReadings.insert(0, currentBill)

        uid = decoded["uid"]

        userBillData = BillData(
            consumerName=billData.get("consumerName"),
            consumerId=billData.get("consumerId"),
            disco=disco,
            status=status,
            meterPhase=meterPhase,
            unitsPresentReading=billData.get("unitsPresentReading"),
            readingDate=billData.get("readingDate"),
            billingHistory=previousReadings,
            monthlyRunningUnits=billData.get("unitsPresentReading")
        )

        
        if oneYearPassed:
            await replaceBillData(uid, userBillData)
            return successResponse(
                200,
                "Your Electricity bill details have been updated successfully.",
                displayUi=True,
            )

        saved, err = await saveBillData(uid, userBillData)
        if not saved:
            return errorResponse(409, err,displayUi=True)

        # 9) Success
        return successResponse(
            201,
            "Your Electricity bill details have been saved successfully.",
            displayUi=True
        )

    except ValidationError as e:
        return errorResponse(422, "Invalid input data", errors=e.errors())

    except Exception:
        return serverErrorResponse("handleBillData failed")
    
    

# Controllers/billDataController.py (append)

async def handleGetBillData(decoded: dict) -> JSONResponse:
    try: 
        uid = decoded["uid"]

        billData = await getBillData(uid)
        if billData is None:
            return errorResponse(404, "Bill Data does not exist")

        return successResponse(
        200,
        "Electricity bill details retrieved successfully.",
        data=billData,
        )
    except Exception:
        return serverErrorResponse("handleGetBillData failed")


async def handleManualCycleUpdate(
    entries: list[ManualMonthCycleEntry],
    decoded: dict,
) -> JSONResponse:
    try:
        uid = decoded["uid"]

        billData = await getBillData(uid, bypassCache=True)
        if billData is None:
            return errorResponse(
                404,
                "Electricity bill data not found. Please upload your bill to continue.",
            )

        readingDate = billData.get("readingDate")
        billingHistory = billData.get("billingHistory")
        latestMonth = (
            billingHistory[0].get("month")
            if isinstance(billingHistory, list) and billingHistory and isinstance(billingHistory[0], dict)
            else None
        )
        if readingDate is None or not isinstance(latestMonth, str) or not latestMonth.strip():
            return errorResponse(
                422,
                "We couldn't find your months details. Please re-upload your electricity bill to continue.",
                displayUi=True
            )

        try:
            cycleEndDate = getCycleEndDate(int(readingDate), latestMonth)
            monthsPassed, requiredMonths = getPassedBillingMonths(
                int(readingDate), cycleEndDate, datetime.now(PKT).date()
            )
        except (TypeError, ValueError):
            return errorResponse(
                422,
                "Some of your months detail look invalid. Please re-upload your electricity bill to continue.",
                displayUi=True
            )

        if monthsPassed == 0:
            return errorResponse(
                409,
                "Everything's already up to date—there are no new billing months to add.",
                displayUi=True,
            )

        if monthsPassed >= 12:
            return errorResponse(
                403,
                "Welcome back! Since it's been over a year, please upload your latest electricity bill to refresh your account.",
                displayUi=True,
                oneYearPassed=True,
            )

        tariffData = await getTariffRates()
        if tariffData is None:
            return errorResponse(
                503,
                "We couldn't load the latest electricity rates right now. Please try again in a moment.",
                displayUi=True,
            )

        result, err = buildUpdatedCycleData(
            billData=billData,
            entries=entries,
            requiredMonths=requiredMonths,
            tariffData=tariffData,
        )
        if err is not None or result is None:
            return errorResponse(422, err or "Invalid cycle readings.", displayUi=True)

        updateFields = result["updateFields"]
        await applyManualCycleUpdate(uid, updateFields)

        return successResponse(
            200,
            "Thanks! Your billing history is now up to date.",
            displayUi=True,
        )

    except Exception:
        return serverErrorResponse("handleManualCycleUpdate failed")


async def handleImageCycleUpdate(
    billImage: UploadFile,
    decoded: dict,
) -> JSONResponse:
    try:
        uid = decoded["uid"]

        # 1) Validate uploaded image first
        imageBytes, errRes = await validateImageUpload(
            billImage,
            "Unable to verify this bill image. Please upload a valid, clearly visible electricity bill.",
        )
        if errRes is not None:
            return errRes

        # 2) Fail-fast pre-checks before calling Gemini
        billData = await getBillData(uid, bypassCache=True)
        if billData is None:
            return errorResponse(
                404,
                "Bill data not found. Please upload your electricity bill first.",
            )

        rawStoredConsumerId = billData.get("consumerId")
        storedConsumerId = (
            rawStoredConsumerId.strip() if isinstance(rawStoredConsumerId, str) else ""
        )
        if not storedConsumerId:
            return errorResponse(
                422,
                "Stored bill data is missing a valid Consumer ID.",
            )

        readingDate = billData.get("readingDate")
        billingHistory = billData.get("billingHistory")
        latestMonth = (
            billingHistory[0].get("month")
            if isinstance(billingHistory, list) and billingHistory and isinstance(billingHistory[0], dict)
            else None
        )
        if readingDate is None or not isinstance(latestMonth, str) or not latestMonth.strip():
            return errorResponse(
                422,
                "Stored bill data is missing billing cycle information.",
            )

        try:
            cycleEndDate = getCycleEndDate(int(readingDate), latestMonth)
            monthsPassed, requiredMonths = getPassedBillingMonths(
                int(readingDate), cycleEndDate, datetime.now(PKT).date()
            )
        except (TypeError, ValueError):
            return errorResponse(
                422,
                "Stored bill data contains invalid billing cycle information.",
            )

        if monthsPassed == 0:
            return errorResponse(
                409,
                "You're still in your current monthly cycle, so no missing previous months need to be submitted right now.",
                displayUi=True,
            )

        if monthsPassed >= 12:
            return errorResponse(
                403,
                "Welcome back! Since it's been over a year, please upload your latest electricity bill to get everything up to date.",
                displayUi=True,
                oneYearPassed=True,
            )

        # 3) Prepare prompt & call Gemini
        prompt = buildImageCyclePrompt(requiredMonths)
        rawRes = await extract_from_image(
            image_bytes=imageBytes,
            prompt=prompt,
            mime_type=billImage.content_type,
        )

        # 4) Extract JSON from Gemini response
        extracted = extractJSON(rawRes)
        if not isinstance(extracted, dict):
            return errorResponse(
                422,
                "Unable to verify this bill image. Please upload a valid, clearly visible electricity bill.",
                displayUi=True,
            )

        # 5) Handle invalid bill response directly
        if not extracted.get("success"):
            return JSONResponse(status_code=422, content=extracted)

        # 5.1) Verify extracted consumerId matches stored consumerId
        rawExtractedConsumerId = extracted.get("consumerId")
        extractedConsumerId = (
            rawExtractedConsumerId.strip()
            if isinstance(rawExtractedConsumerId, str)
            else ""
        )
        if not extractedConsumerId or extractedConsumerId != storedConsumerId:
            return errorResponse(
                422,
                "The uploaded bill's Consumer ID does not match your existing account's Consumer ID.",
                displayUi=True,
            )

        # 6) Fetch tariff rates, build updates, persist
        tariffData = await getTariffRates()
        if tariffData is None:
            return errorResponse(
                503,
                "We couldn't load the latest electricity rates right now. Please try again in a moment.",
                displayUi=True,
            )

        result, err = buildUpdatedCycleDataFromImage(
            billData=billData,
            monthsData=extracted.get("monthsData"),
            requiredMonths=requiredMonths,
            tariffData=tariffData,
        )
        if err is not None or result is None:
            return errorResponse(422, err or "Invalid bill image.", displayUi=True)

        updateFields = result["updateFields"]
        await applyManualCycleUpdate(uid, updateFields)

        return successResponse(
            200,
            "Thanks! Your billing history is now up to date.",
            displayUi=True,
        )

    except Exception:
        return serverErrorResponse("handleImageCycleUpdate failed")
