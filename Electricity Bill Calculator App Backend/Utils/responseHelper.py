import logging

from fastapi import HTTPException
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)


class AppHTTPException(HTTPException):
    """HTTPException carrying an optional displayUi flag and extra payload fields."""

    def __init__(
        self,
        status_code: int,
        detail: str,
        displayUi: bool = False,
        headers: dict[str, str] | None = None,
        **extra,
    ) -> None:
        super().__init__(status_code=status_code, detail=detail, headers=headers)
        self.displayUi = displayUi
        self.extra = extra

SERVER_ERROR_MESSAGE = (
    "A network or internal server error occurred. "
    "Please check your connection or try again later."
)

def errorResponse(statusCode: int, message: str, displayUi:bool = False, **extra) -> JSONResponse:
    content = {"success": False, "message": message,"displayUi":displayUi}
    if extra:
        content.update(extra)
    return JSONResponse(status_code=statusCode, content=content)


def serverErrorResponse(context: str = "Unhandled server error") -> JSONResponse:
    logger.exception(context)
    return errorResponse(500, SERVER_ERROR_MESSAGE, displayUi=True)


def successResponse(statusCode: int, message: str,displayUi:bool=False, data: dict | None = None,
                    **extra) -> JSONResponse:
    content = {"success": True, "message": message,"displayUi":displayUi}
    if data is not None:
        content["data"] = data
    if extra:
        content.update(extra)
    return JSONResponse(status_code=statusCode, content=content)