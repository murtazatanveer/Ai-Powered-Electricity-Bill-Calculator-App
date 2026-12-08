# Routes/credentialsRoutes.py
from fastapi import APIRouter, Depends,Path
from pydantic import EmailStr
from typing import Annotated
from Dependencies.rateLimiter import rateLimitAuthEmail, rateLimitPathEmail
from Dependencies.verifyAuthToken import verifyToken
from Models.credentialsModels import Credentials
from Controllers.credentialsController import handleSetCredentials,handleEmailExists


router = APIRouter(prefix="/user",tags=["Credentials"])


@router.post(
    "/add-credentials",
    dependencies=[Depends(rateLimitAuthEmail("auth", 5, 15, 60))],
)
async def setCredentials(
    credentials: Credentials,
    decoded: dict = Depends(verifyToken)
):
    return await handleSetCredentials(credentials, decoded)

@router.get(
    "/{email}",
    dependencies=[Depends(rateLimitPathEmail("auth", 5, 15, 60))],
)
async def checkEmailExists(email: Annotated[EmailStr, Path(..., description="Enter your email")]):
    return await handleEmailExists(email)