# Controllers/predictionController.py
import asyncio

from fastapi.responses import JSONResponse

from Models.mlInputModel import ModelInput,ModelInputUpdate
from Services.BillData.getBillDataService import getBillData
from Services.BillCalculation.getTariffRatesService import getTariffRates
from Services.Shared.billCalculator import calculateBill, decideNewStatus
from Services.Shared.modelInputHelper import getModelInput, modelInputExists
from Services.Prediction.predictBillService import mapPredictionToUnits, predictBill
from Services.Prediction.setModelInputService import saveModelInput
from Services.Prediction.updateModelInputService import mergeModelInput
from Utils.responseHelper import errorResponse, serverErrorResponse, successResponse

async def handlePredictBill(
    decoded: dict,
    fpa: float = 0.0,
    qta: float = 0.0,
) -> JSONResponse:
    try:
        uid = decoded["uid"]

        # 1) Fetch user's BillData
        billData = await getBillData(uid)
        if billData is None:
            return errorResponse(409, "Bill Data not found")

        billingHistory = billData.get("billingHistory") or []
        if not billingHistory:
            return errorResponse(422, "No billing history found in BillData")

        # 2) Fetch user's stored ModelInputs
        modelInput = await getModelInput(uid)
        if modelInput is None:
            return errorResponse(409, "Model Input not found. Use /set-model-input first.")

        # 3) ML prediction (offloaded off event loop)
        try:
            predictedBill = await asyncio.to_thread(predictBill, modelInput)
        except RuntimeError:
            return serverErrorResponse("predictBill failed")

        # 4) Quantile mapping → Pakistani units
        mapping = mapPredictionToUnits(predictedBill, billingHistory)
        if not mapping.get("success"):
            return errorResponse(422, mapping.get("reason", "Not enough billing history yet to predict next month's bill. Please check again after a few more billing cycles."),displayUi=True)

        mappedUnits = int(round(mapping["mappedUnits"]))

        # 5) Determine effective status for billing (no DB write on BillData)
        currentStatus = billData.get("status")
        newStatus = decideNewStatus(
            currentStatus=currentStatus,
            consumedUnits=mappedUnits,
        )
        effectiveStatus = newStatus or currentStatus

        # 6) Fetch tariff rates
        tariffData = await getTariffRates()
        if tariffData is None:
            return serverErrorResponse("We couldn't find the latest tariff rates to calculate your bill right now. Please try again in a little while.")

        # 7) Calculate the bill using the EFFECTIVE status
        billResult = calculateBill(
            units=mappedUnits,
            status=effectiveStatus,
            tariffData=tariffData,
            fpaRate=fpa or 0.0,
            qtaRate=qta or 0.0,
        )

        # 8) Response (no DB persistence)
        return successResponse(
            200,
            "Your next monthly bill has been predicted",
            data={
                "currentStatus": currentStatus,
                "effectiveStatus": effectiveStatus,
                "statusWouldChange": effectiveStatus != currentStatus,
                "totalBill": billResult["totalBill"],
                "slabWiseEnergyCost": billResult["slabWiseEnergyCost"],
                "billBreakDown": billResult["billBreakDown"],
            },
        )
    except Exception:
        return serverErrorResponse("predictionController failed")

# /set-model-input
async def handleSetModelInput(
    modelInput: ModelInput,
    decoded: dict,
) -> JSONResponse:
    try:
        uid = decoded["uid"]

        # 1) Reject if already exists
        if await modelInputExists(uid):
            return errorResponse(409, "Model Input already exists")

        # 2) Dump model fields
        data = modelInput.model_dump()

        # 3) Save to Firestore
        await saveModelInput(uid, data)

        # 4) Success
        return successResponse(
            201,
            "Your home appliance details have been added successfully.",
            displayUi=True
        )
    except Exception:
        return serverErrorResponse("predictionController failed")

async def handleUpdateModelInput(
    modelInput: ModelInputUpdate,
    decoded: dict,
) -> JSONResponse:
    try:
        uid = decoded["uid"]

        # 1) Reject if the document doesn't exist yet
        if not await modelInputExists(uid):
            return errorResponse(404, "Model Input not found. Use /set-model-input first.")

        # 2) Only include fields the client actually sent
        data = modelInput.model_dump(exclude_unset=True, exclude_none=True)

        if not data:
            return errorResponse(400, "No fields provided to update.")

        # 3) Partial update — merges into the existing document
        await mergeModelInput(uid, data)

        # 4) Success
        return successResponse(
            200,
            "Your home appliance details have been updated successfully.",
           displayUi=True
        )
    except Exception:
        return serverErrorResponse("predictionController failed")