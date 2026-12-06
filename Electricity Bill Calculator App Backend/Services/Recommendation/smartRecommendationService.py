# Services/Recommendation/smartRecommendationService.py
"""
Smart Recommendation service.
"""
import calendar
from datetime import date, datetime
from statistics import mean
from typing import Any
from zoneinfo import ZoneInfo

PKT = ZoneInfo("Asia/Karachi")

from Services.BillData.getBillDataService import getBillData
from Services.BillCalculation.getTariffRatesService import getTariffRates
from Services.Shared.billCalculator import (
    LIFELINE_THRESHOLD,
    PROTECTED_THRESHOLD,
    calculateBill,
    decideNewStatus,
)


# ─────────────────────────────────────────────────────────────
# Constants
# ─────────────────────────────────────────────────────────────
HISTORY_WINDOW = 6

NEXT_STATUS_MAP = {
    "Lifeline": ("Protected", LIFELINE_THRESHOLD),
    "Protected": ("Not Protected", PROTECTED_THRESHOLD),
    "Not Protected": (None, None),
}


# ─────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────
def _cycleStartDate(readingDate: int, today: date) -> date:
    """Return the date the current cycle started."""
    if today.day > readingDate:
        year, month = today.year, today.month
    else:
        if today.month == 1:
            year, month = today.year - 1, 12
        else:
            year, month = today.year, today.month - 1

    day = min(readingDate, calendar.monthrange(year, month)[1])
    return date(year, month, day)


def _nextReadingDate(readingDate: int, today: date) -> date:
    """Return the next reading date."""
    if today.day <= readingDate:
        year, month = today.year, today.month
    elif today.month == 12:
        year, month = today.year + 1, 1
    else:
        year, month = today.year, today.month + 1

    day = min(readingDate, calendar.monthrange(year, month)[1])
    return date(year, month, day)


def _historicalAverage(billingHistory: list[dict]) -> float | None:
    """Mean of the last N months' units. None if not enough history."""
    units = [
        r.get("units")
        for r in billingHistory[:HISTORY_WINDOW]
        if isinstance(r.get("units"), (int, float))
    ]
    return round(mean(units), 2) if len(units) >= 3 else None


# ─────────────────────────────────────────────────────────────
# Main generator
# ─────────────────────────────────────────────────────────────
async def generateSmartRecommendation(uid: str) -> tuple[dict[str, Any] | None, str | None]:
    """
    Returns (recommendationDict, None) on success, or (None, reason) on failure:
      - reason == "bill_data_missing" when BillData does not exist
      - reason == "no_reading" when no intermediate reading exists or daysElapsed <= 0
    """
    # 1) Fetch BillData
    billData = await getBillData(uid)
    if billData is None:
        return None, "bill_data_missing"

    readingDate = billData.get("readingDate")
    unitsPresentReading = billData.get("unitsPresentReading")
    monthlyRunningUnits = billData.get("monthlyRunningUnits")
    currentStatus = billData.get("status")
    billingHistory = billData.get("billingHistory") or []

    if readingDate is None or unitsPresentReading is None or monthlyRunningUnits is None:
        return None, "no_reading"

    # 2) Require an intermediate reading for the current cycle
    #    If monthlyRunningUnits == unitsPresentReading, no reading has been
    #    submitted since the cycle started → 404.
    if monthlyRunningUnits <= unitsPresentReading:
        return None, "no_reading"

    # 3) Units so far this cycle
    unitsSoFar = monthlyRunningUnits - unitsPresentReading

    # 4) Days elapsed / remaining (Pakistan Standard Time)
    today = datetime.now(PKT).date()
    cycleStart = _cycleStartDate(readingDate, today)
    nextReadingDate = _nextReadingDate(readingDate, today)

    daysElapsed = (today - cycleStart).days
    daysRemaining = (nextReadingDate - today).days

    if daysElapsed <= 0:
        return None, "same_day"

    # 5) Daily rate + projection
    dailyRate = round(unitsSoFar / daysElapsed, 2)
    projectedMonthUnits = round(unitsSoFar + (dailyRate * daysRemaining), 2)

    # 6) Historical average
    historicalAverage = _historicalAverage(billingHistory)

    percentageVsAverage = None
    if historicalAverage and historicalAverage > 0:
        percentageVsAverage = round(
            (projectedMonthUnits - historicalAverage) / historicalAverage * 100, 2
        )

    # 7) I1 — daily rate vs. average daily rate
    averageDailyRate = None
    dailyRateChangePercent = None
    if historicalAverage and historicalAverage > 0:
        averageDailyRate = round(historicalAverage / 30, 2)
        if averageDailyRate > 0:
            dailyRateChangePercent = round(
                (dailyRate - averageDailyRate) / averageDailyRate * 100, 2
            )

    # 8) Next status threshold (uses shared decideNewStatus so Lifeline > 200 jumps to Not Protected)
    defaultNextStatus, nextThreshold = NEXT_STATUS_MAP.get(currentStatus, (None, None))
    escalatedStatus = decideNewStatus(currentStatus, projectedMonthUnits)
    willCrossThreshold = escalatedStatus is not None
    nextStatus = escalatedStatus or defaultNextStatus
    if escalatedStatus == "Not Protected":
        nextThreshold = PROTECTED_THRESHOLD
    elif escalatedStatus == "Protected":
        nextThreshold = LIFELINE_THRESHOLD

    # 9) Bill impact
    billImpact = None
    if willCrossThreshold and nextStatus:
        tariffData = await getTariffRates()
        if tariffData:
            currBill = calculateBill(
                units=int(round(projectedMonthUnits)),
                status=currentStatus,
                tariffData=tariffData,
                fpaRate=0.0,
                qtaRate=0.0,
            )
            nextBill = calculateBill(
                units=int(round(projectedMonthUnits)),
                status=nextStatus,
                tariffData=tariffData,
                fpaRate=0.0,
                qtaRate=0.0,
            )
            billImpact = {
                "currentBillAtCurrentStatus": currBill["totalBill"],
                "projectedBillAtNextStatus": nextBill["totalBill"],
                "difference": round(
                    nextBill["totalBill"] - currBill["totalBill"], 2
                ),
            }

    # 10) Headline + suggestions
    headlineParts = []
    if historicalAverage:
        headlineParts.append(
            f"If your usage stays the same, you'll likely reach around {int(projectedMonthUnits)} units by the end of this month."
        )
        if percentageVsAverage and percentageVsAverage > 0:
            headlineParts.append(
                f"that's {percentageVsAverage:.0f}% above your {int(historicalAverage)} units monthly average."
            )
        elif percentageVsAverage is not None:
            headlineParts.append(
                f"that's {abs(percentageVsAverage):.0f}% below your {int(historicalAverage)} units monthly average."
            )
    else:
        headlineParts.append(
            f"If your usage stays the same, you'll likely reach around {int(projectedMonthUnits)} units by the end of this month."
        )
    headline = " ".join(headlineParts)

    suggestions = []
    if dailyRateChangePercent is not None:
        direction = "faster" if dailyRateChangePercent > 0 else "slower"
        suggestions.append(
            f"Your daily usage is {abs(dailyRateChangePercent):.0f}% {direction} than your normal average."
        )

    if willCrossThreshold and nextThreshold:
        excess = round(projectedMonthUnits - nextThreshold, 2)
        suggestions.append(
            f"You're projected to exceed {nextThreshold} units and move from {currentStatus} to {nextStatus} by the end of this month."
        )
        if daysRemaining > 0:
            reduceAverage = round(float(excess / daysRemaining), 1)
            suggestions.append(f"Reduce your daily usage by {reduceAverage} units to stay in the {currentStatus} category through the end of this billing cycle.")
            suggestions.append(f"To stay in the {currentStatus} category, try keeping your daily usage around {abs(averageDailyRate - reduceAverage):.1f} units until this billing cycle ends.")
        
    if daysRemaining == 0:
        suggestions.append(
            "Today is your monthly meter reading date."
        )
    elif daysRemaining <= 3:
        dayLabel = "day" if daysRemaining == 1 else "days"
        suggestions.append(
            f"Your next meter reading is just {daysRemaining} {dayLabel} away!"
        )

    # 11) Assemble
    return {
        "unitsSoFar": unitsSoFar,
        "daysElapsed": daysElapsed,
        "daysRemaining": daysRemaining,
        "dailyRate": dailyRate,
        "averageDailyRate": averageDailyRate,
        "projectedMonthUnits": projectedMonthUnits,
        "historicalAverage": historicalAverage,
        "percentageVsAverage": percentageVsAverage,
        "dailyRateChangePercent": dailyRateChangePercent,
        "currentStatus": currentStatus,
        "nextStatus": nextStatus,
        "nextThreshold": nextThreshold,
        "willCrossThreshold": willCrossThreshold,
        "billImpact": billImpact,
        "headline": headline,
        "suggestions": suggestions,
    }, None
