# Utils/imageValidator.py
from fastapi import UploadFile
from fastapi.responses import JSONResponse

from Utils.responseHelper import errorResponse

ALLOWED_IMAGE_TYPES = {
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "image/heic",
    "image/heif",
}

MAX_IMAGE_SIZE = int(1.5 * 1024 * 1024)  # 1.5 MB


async def validateImageUpload(
    image: UploadFile,
    emptyMessage: str,
) -> tuple[bytes | None, JSONResponse | None]:
    if image.content_type not in ALLOWED_IMAGE_TYPES:
        return None, errorResponse(
            415,
           f"Your image format ({image.content_type}) isn't supported. Please upload an image in PNG, JPG, JPEG, WEBP, HEIC, or HEIF format.",
            displayUi=True,
        )

    imageBytes = await image.read(MAX_IMAGE_SIZE + 1)
    if not imageBytes:
        return None, errorResponse(400, emptyMessage, displayUi=True)

    if len(imageBytes) > MAX_IMAGE_SIZE:
        return None, errorResponse(
            413,
            "Your image is larger than the 1.5 MB limit. Please upload a smaller image to continue.",
            displayUi=True,
        )

    return imageBytes, None
