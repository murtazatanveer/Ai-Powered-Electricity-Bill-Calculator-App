# Models/billDataModel.py
from typing import Annotated, List, Literal

from pydantic import BaseModel, Field, StringConstraints


DiscoType = Literal[
    "IESCO", "LESCO", "PESCO", "GEPCO", "FESCO",
    "MEPCO", "HESCO", "SEPCO", "QESCO",
    "K-Electric", "TESCO", "HAZECO",
]
ConsumerStatus = Literal["Protected", "Not Protected", "Lifeline"]
MeterPhase = Literal["Single Phase", "Three Phase"]


class Readings(BaseModel):
    month: Annotated[str, Field(..., description="Reading Month")]
    units: Annotated[int, Field(..., description="Month Units Consumed", gt=-1)]
    bill: Annotated[int, Field(..., description="Month Bill")]


class BillData(BaseModel):
    consumerName: Annotated[str, Field(..., description="Consumer Name", min_length=2)]
    consumerId: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=1, pattern=r"^\d+$"),
        Field(..., description="Consumer ID printed on the electricity bill"),
    ]
    disco: Annotated[DiscoType, Field(..., description="User Electricity Provider Disco")]
    status: Annotated[ConsumerStatus, Field(..., description="User Electricity Bill Status")]
    meterPhase: Annotated[MeterPhase, Field(..., description="User Electricity Meter Phase")]
    unitsPresentReading: Annotated[
        int, Field(..., gt=0, description="Current Meter Units Reading")
    ]
    readingDate: Annotated[
        int, Field(..., description="Reading Date of meter", gt=0, lt=32)
    ]
    billingHistory: Annotated[
        List[Readings], Field(..., description="Consumer Billing History")
    ]

    monthlyRunningUnits: Annotated[int, Field(..., gt=0,description="Latest running reading within current cycle")]


class ManualMonthCycleEntry(BaseModel):
    month: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=1),
        Field(..., description="Missing billing month in 'Mon YYYY' format (e.g., 'Sep 2026')"),
    ]
    units: Annotated[
        int,
        Field(..., ge=0, description="Cumulative meter reading at the end of that billing month"),
    ]



