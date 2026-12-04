# Services/BillCalculation/meterReadingService.py
from Configuration.gemini_client import extract_from_image
from Prompts.meterOCRPrompt import PROMPT as METER_READING_PROMPT
from Utils.extractJson import extractJSON


async def extractMeterReading(imageBytes: bytes, mimeType: str) -> dict:
    rawRes = await extract_from_image(
        image_bytes=imageBytes,
        prompt=METER_READING_PROMPT,
        mime_type=mimeType,
    )
    return extractJSON(rawRes)
