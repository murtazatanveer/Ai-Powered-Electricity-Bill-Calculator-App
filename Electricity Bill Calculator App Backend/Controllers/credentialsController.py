# Controllers/credentialsController.py
from fastapi.responses import JSONResponse
from fastapi import Path
from pydantic import EmailStr
from typing import Annotated

from Models.credentialsModels import Credentials
from Services.User.addCredentialsService import (
    createUser,
    emailExistsInUsers,
    userExists,
)
from Services.User.checkEmailExistsService import emailExists
from Utils.responseHelper import errorResponse, serverErrorResponse, successResponse


async def handleSetCredentials(credentials: Credentials, decoded: dict) -> JSONResponse:
    try:

        uid = decoded["uid"]
        email = decoded.get("email")

        # 1) Check if user already exists by uid or email
        if await userExists(uid):
            return errorResponse(409, "User Already Exists")

        if email and await emailExistsInUsers(email):
            return errorResponse(409, "Email Already Exists")

        # 2) Create user document
        await createUser(uid=uid, email=email, fullName=credentials.fullName)

        # 3) Success response
        return successResponse(
            201,
            "User Created Successfully",
            displayUi=True
        )
    except Exception:
        return serverErrorResponse("handleSetCredentials failed")
    

async def handleEmailExists(email: Annotated[EmailStr,Path(...,description="Enter your email")] ) -> JSONResponse:
    try:
        exists = await emailExists(email)

        if exists:
            return successResponse(200, "Email exists",displayUi=True)

        return errorResponse(404, "Email does not exist",displayUi=True)

    except Exception:
        return serverErrorResponse("handleEmailExists failed")
    
    
