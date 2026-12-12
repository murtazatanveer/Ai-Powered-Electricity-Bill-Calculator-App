# Controllers/billCalculationController.py
from fastapi.responses import JSONResponse
# from datetime import datetime
from fastapi import UploadFile

from Models.billcalculationModels import BillCalculation
from Services.BillData.getBillDataService import getBillData
from Services.Shared.billCalculator import calculateBill, decideNewStatus
from Services.BillCalculation.calculateBillService import persistBillCalculation
from Services.BillCalculation.getReadingsService import getReadingsByUid
from Services.BillCalculation.getTariffRatesService import getTariffRates
from Services.BillCalculation.getReadingByIdService import getReadingById
from Services.BillCalculation.deleteReadingService import deleteReading
from Services.BillCalculation.meterReadingService import extractMeterReading

from Utils.imageValidator import validateImageUpload
from Utils.responseHelper import errorResponse, serverErrorResponse, successResponse


async def _calculateAndSaveBill(
    uid: str,
    readingUnits: int,
    fpaRate: float,
    qtaRate: float,
) -> JSONResponse:
    # 1) Fetch user's BillData
    billData = await getBillData(uid, bypassCache=True)
    if billData is None:
        return errorResponse(409, "Bill Data does not exist")

    # 2) Fetch tariff rates
    tariffData = await getTariffRates()
    if tariffData is None:
        return errorResponse(
            500,
            "A network or internal server error occurred. Please check your connection or try again later.",
            displayUi=True,
        )

    # 3) Fetch cycle baseline + latest monthly reading
    unitsPresentReading = billData.get("unitsPresentReading")
    if unitsPresentReading is None:
        return errorResponse(422, "unitsPresentReading missing from BillData")

    monthlyRunningUnits = billData.get("monthlyRunningUnits")

    # 3a) Sanity check — reading can't decrease within the cycle
    if monthlyRunningUnits is not None and readingUnits <= monthlyRunningUnits:
        return errorResponse(
            422,
            f"Please enter a meter reading higher than your previous reading of {monthlyRunningUnits} units.", displayUi=True
        )

    # 4) Compute consumed units from CYCLE BASELINE
    consumedUnits = readingUnits - unitsPresentReading
    if consumedUnits < 0:
        return errorResponse(
            422,
            f"Please enter a meter reading higher than this month cycle's starting reading of {unitsPresentReading} units.",
            displayUi=True
        )

    # 5) Status-update check (Rules 1 & 2)
    previousStatus = billData.get("status")     # ← capture BEFORE transition
    if previousStatus not in ("Lifeline", "Protected", "Not Protected"):
        return errorResponse(422, "Invalid or missing status in BillData")

    currentStatus = previousStatus

    newStatus = decideNewStatus(
        currentStatus=currentStatus,
        consumedUnits=consumedUnits,
    )
    statusUpdated = False
    if newStatus and newStatus != currentStatus:
        currentStatus = newStatus
        statusUpdated = True

    # 6) Calculate the bill
    billResult = calculateBill(
        units=consumedUnits,
        status=currentStatus,
        tariffData=tariffData,
        fpaRate=fpaRate,
        qtaRate=qtaRate,
    )

    # 7) Assemble the readings document
    readingsDoc = {
        "consumedUnits": consumedUnits,
        "status": currentStatus,
        "previousStatus": previousStatus,
        "statusUpdated": statusUpdated,
        "totalBill": billResult["totalBill"],
        "slabWiseEnergyCost": billResult["slabWiseEnergyCost"],
        "billBreakDown": billResult["billBreakDown"],
    }

    # 8) Persist atomically to Firestore
    await persistBillCalculation(
        uid=uid,
        newReading=readingUnits,
        billResult=readingsDoc,
        newStatus=currentStatus if statusUpdated else None,
    )

    # 9) Response
    return successResponse(
        200,
        "Bill calculated successfully",
        data={
            **readingsDoc,
        },
    )


async def handleCalculateBill(bill: BillCalculation, decoded: dict) -> JSONResponse:
    try:
        return await _calculateAndSaveBill(
            uid=decoded["uid"],
            readingUnits=bill.units,
            fpaRate=bill.FPA or 0.0,
            qtaRate=bill.QTA or 0.0,
        )
    except Exception:
        return serverErrorResponse("handleCalculateBill failed")



async def handleGetReadings(
    decoded: dict,
    limit: int = 5,
    lastDocId: str | None = None,
) -> JSONResponse:
    try:
        uid = decoded["uid"]

        readings = await getReadingsByUid(uid, limit=limit, lastDocId=lastDocId)

        return successResponse(
        200,
        "Readings fetched successfully",
        data=readings,
        )
    except Exception:
        return serverErrorResponse("handleGetReadings failed")
    
# Controllers/billCalculationController.py (append)

async def handleGetReadingById(docId: str, decoded: dict) -> JSONResponse:
    try:
        reading = await getReadingById(docId)
        if reading is None or reading.get("uid") != decoded["uid"]:
            return errorResponse(404, "Reading not found")

        return successResponse(
            200,
            "Reading fetched successfully",
            data=reading,
        )
    except Exception:
        return serverErrorResponse("handleGetReadingById failed") 
    
    # Controllers/billCalculationController.py (append)

async def handleGetTariffRates() -> JSONResponse:
    try:
        tariffData = await getTariffRates()
        if tariffData is None:
            return errorResponse(404, "Tariff rates are not available. Please try again later.",displayUi=True)

        # Convert any Firestore timestamp fields to ISO strings
        for key, value in tariffData.items():
            if hasattr(value, "isoformat"):
                tariffData[key] = value.isoformat()

        return successResponse(
            200,
            "Tariff rates fetched successfully",
            data=tariffData,
        )
    except Exception:
        return serverErrorResponse("handleGetTariffRates failed")
    

# Controllers/billCalculationController.py (append)

async def handleDeleteReading(docId: str, decoded: dict) -> JSONResponse:
    try:
        uid = decoded["uid"]

        deleted, err = await deleteReading(docId, uid)
        if not deleted:
            if err == "Reading not found":
                return errorResponse(404, err)
            if err in (
                "Only the latest reading can be deleted.",
                "Only readings from your current monthly billing cycle can be deleted.",
            ):
                return errorResponse(409, err, displayUi=True)
            return serverErrorResponse("handleDeleteReading failed")

        return successResponse(
            200,
            "Reading deleted successfully",
            displayUi=True
        )
    except Exception:
        return serverErrorResponse("handleDeleteReading failed")
    

async def handleMeterReading(
    billImage: UploadFile,
    fpa: float,
    qta: float,
    decoded: dict,
) -> JSONResponse:
    try:
        uid = decoded["uid"]

        # 1) Validate uploaded image (type, non-empty, size)
        imageBytes, errRes = await validateImageUpload(
            billImage,
            "Unable to read this meter image. Please upload a clear image of your electricity meter.",
        )
        if errRes is not None:
            return errRes

        # 2) Gemini extraction
        extraction = await extractMeterReading(imageBytes, billImage.content_type)

        # 5) Handle Gemini's response
        if not isinstance(extraction, dict) or not extraction.get("success"):
            message = (
                extraction.get("message", "Unable to read this meter image. Please upload a clear image of your electricity meter.")
                if isinstance(extraction, dict)
                else "Unable to read this meter image. Please upload a clear image of your electricity meter."
            )
            return errorResponse(422, message, displayUi=True)

        units = extraction.get("units")
        if isinstance(units, bool) or not isinstance(units, int) or units < 0:
            return errorResponse(422, "Unable to read the meter units. Please upload a clearer image or enter units manually",displayUi=True)

        # 6) Calculate and persist using shared bill calculation logic
        return await _calculateAndSaveBill(
            uid=uid,
            readingUnits=units,
            fpaRate=fpa or 0.0,
            qtaRate=qta or 0.0,
        )
    except Exception:
        return serverErrorResponse("handleMeterReading failed")