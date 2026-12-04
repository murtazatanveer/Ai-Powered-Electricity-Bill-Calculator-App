# Controllers/billDataController.py
# from pathlib import Path

from fastapi import UploadFile
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from Configuration.gemini_client import extract_from_image
from Models.billDataModels import BillData
from Prompts.billExtractionPrompt import BILL_EXTRACTION_PROMPT
from Services.BillData.getBillDataService import getBillData
from Services.BillData.setBillDataService import (
    billDataExists,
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
) -> JSONResponse:
    try:
        uid = decoded["uid"]

        # 0) Reject duplicate BillData BEFORE spending Gemini OCR quota
        if await billDataExists(uid):
            return errorResponse(409, "Bill Data Already Exists", displayUi=True)

        # 1) Validate uploaded image (type, non-empty, size)
        imageBytes, errRes = await validateImageUpload(
            billImage,
            "Invalid bill image. Please upload a valid electricity bill image.",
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
                billData.get("message", "Invalid bill image. Please upload a valid electricity bill image.")
                if isinstance(billData, dict)
                else "Invalid bill image. Please upload a valid electricity bill image."
            )
            return errorResponse(422, message, displayUi=True)

        # 6) Bill month validation
        # ok, err = validateBillMonth(billData)
        # if not ok:
        #     return errorResponse(422, err,displayUi=True)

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
            disco=disco,
            status=status,
            meterPhase=meterPhase,
            unitsPresentReading=billData.get("unitsPresentReading"),
            readingDate=billData.get("readingDate"),
            billingHistory=previousReadings,
            monthlyRunningUnits=billData.get("unitsPresentReading")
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