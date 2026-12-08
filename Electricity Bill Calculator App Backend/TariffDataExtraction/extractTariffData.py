
import logging

from google.cloud import firestore
from Configuration.gemini_client import extract_from_html
from Configuration.config import settings
from Configuration.firestore_client import get_db
from Utils.cleanHtml import cleanHTML
from Utils.fetchHtml import fetchHTML
from Utils.extractJson import extractJSON
from Prompts.tariffDataExtraction import TARIFF_DATA_EXTRACTION_PROMPT
from Services.BillCalculation.getTariffRatesService import invalidateTariffRatesCache

logger = logging.getLogger(__name__)
URL = settings.tariff_data_extraction_url


async def extractTariffRates():
    try:
        rawHtml = await fetchHTML(URL, 40.0)
        cleaned = cleanHTML(rawHtml)
        rawRes = await extract_from_html(TARIFF_DATA_EXTRACTION_PROMPT, cleaned)
        tariffData = extractJSON(rawRes)

        if not isinstance(tariffData, dict) or not tariffData.get("success"):
            logger.warning("Tariff extraction returned unsuccessful response: %s", tariffData)
            return

        tariffData.pop("success", None)
        tariffData["updatedAt"] = firestore.SERVER_TIMESTAMP

        db = get_db()
        await db.collection("TariffRates").document(settings.tariff_data_document_id).set(
            tariffData, merge=True
        )
        logger.info("Tariff rates updated in Firestore.")
        await invalidateTariffRatesCache()

    except Exception:
        logger.exception("Failed to extract and update tariff rates")

