# Models/predictionModel.py
from typing import Annotated, Literal, Optional

from pydantic import BaseModel, Field


class ModelInput(BaseModel):
    Area_Type: Annotated[
        Literal["Urban", "Semi-Urban", "Rural"],
        Field(..., description="Enter Your Area Type"),
    ]
    Household_Size: Annotated[int, Field(..., description="Household Size", gt=0)]
    Rooms: Annotated[int, Field(..., description="Number of rooms", gt=-1, lt=50)]
    AC_Units: Annotated[int, Field(..., description="Number of AC units", gt=-1)]
    Fan_Count: Annotated[int, Field(..., description="Number of fans", gt=0)]
    Light_Count: Annotated[int, Field(..., description="Number of lights", gt=0)]
    Refrigerator: Annotated[
        Literal[0, 1], Field(..., description="Has refrigerator? 1=Yes, 0=No"),
    ]
    TV_Count: Annotated[int, Field(..., description="Number of TVs", gt=-1)]
    Washing_Machine: Annotated[
        Literal[0, 1], Field(..., description="Has washing machine? 1=Yes, 0=No"),
    ]
    Other_Appliances: Annotated[int, Field(..., description="Other appliances", gt=-1)]
    Temperature_C: Annotated[float, Field(..., description="Temperature (°C)", gt=8)]
    Tariff_Category: Annotated[
        Literal["Residential", "Residential-Lifeline"],
        Field(..., description="Tariff category"),
    ]


class ModelInputUpdate(BaseModel):
    Area_Type: Annotated[
        Optional[Literal["Urban", "Semi-Urban", "Rural"]],
        Field(default=None, description="Enter Your Area Type"),
    ]
    Household_Size: Annotated[Optional[int], Field(default=None, description="Household Size", gt=0)]
    Rooms: Annotated[Optional[int], Field(default=None, description="Number of rooms", gt=-1, lt=50)]
    AC_Units: Annotated[Optional[int], Field(default=None, description="Number of AC units", gt=-1)]
    Fan_Count: Annotated[Optional[int], Field(default=None, description="Number of fans", gt=0)]
    Light_Count: Annotated[Optional[int], Field(default=None, description="Number of lights", gt=0)]
    Refrigerator: Annotated[
        Optional[Literal[0, 1]], Field(default=None, description="Has refrigerator? 1=Yes, 0=No"),
    ]
    TV_Count: Annotated[Optional[int], Field(default=None, description="Number of TVs", gt=-1)]
    Washing_Machine: Annotated[
        Optional[Literal[0, 1]], Field(default=None, description="Has washing machine? 1=Yes, 0=No"),
    ]
    Other_Appliances: Annotated[Optional[int], Field(default=None, description="Other appliances", gt=-1)]
    Temperature_C: Annotated[Optional[float], Field(default=None, description="Temperature (°C)", gt=8)]
    Tariff_Category: Annotated[
        Optional[Literal["Residential", "Residential-Lifeline"]],
        Field(default=None, description="Tariff category"),
    ]