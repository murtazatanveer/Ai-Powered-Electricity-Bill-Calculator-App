# Services/BillCalculation/getTariffRatesService.py
from Configuration.config import settings
from Utils.firestoreHelpers import getDoc


async def getTariffRates() -> dict | None:
    return await getDoc("TariffRates", settings.tariff_data_document_id)
