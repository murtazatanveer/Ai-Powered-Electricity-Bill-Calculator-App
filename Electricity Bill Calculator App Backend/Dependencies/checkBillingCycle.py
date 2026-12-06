import calendar
import logging
from datetime import date, datetime
from zoneinfo import ZoneInfo

from fastapi import Depends

from Dependencies.verifyAuthToken import verifyToken
from Services.BillData.getBillDataService import getBillData
from Utils.responseHelper import AppHTTPException, SERVER_ERROR_MESSAGE

logger = logging.getLogger(__name__)

PKT = ZoneInfo("Asia/Karachi")


def _parseBillMonth(monthStr: str) -> datetime:
    cleaned = monthStr.strip()
    for fmt in ("%b %Y", "%B %Y"):
        try:
            return datetime.strptime(cleaned, fmt)
        except ValueError:
            continue
    raise ValueError(f"Unrecognized billing month format: {monthStr!r}")


def getCycleEndDate(readingDate: int, latestBillMonth: str) -> date:
    """Return the inclusive final date of the active billing cycle."""
    if not 1 <= readingDate <= 31:
        raise ValueError(f"Invalid readingDate: {readingDate}")

    latestDt = _parseBillMonth(latestBillMonth)
    if latestDt.month == 12:
        endYear, endMonth = latestDt.year + 1, 1
    else:
        endYear, endMonth = latestDt.year, latestDt.month + 1

    endDay = min(readingDate, calendar.monthrange(endYear, endMonth)[1])
    return date(endYear, endMonth, endDay)


def getPassedBillingMonths(
    readingDate: int, cycleEndDate: date, today: date
) -> tuple[int, list[str]]:
    """Return (monthsPassed, requiredMonths) for completed cycles after cycleEndDate."""
    if today <= cycleEndDate:
        return 0, []

    months = (today.year - cycleEndDate.year) * 12 + (today.month - cycleEndDate.month)
    todayReadingDay = min(readingDate, calendar.monthrange(today.year, today.month)[1])
    if today.day > todayReadingDay:
        months += 1

    if months >= 12:
        return months, []

    requiredMonths: list[str] = []
    year, month = cycleEndDate.year, cycleEndDate.month
    for _ in range(months):
        requiredMonths.append(date(year, month, 1).strftime("%b %Y"))
        if month == 12:
            year, month = year + 1, 1
        else:
            month += 1

    return months, requiredMonths


async def checkBillingCycle(decoded: dict = Depends(verifyToken)) -> None:
    """Block gated endpoints once the user's PKT date passes their active billing cycle."""
    uid = decoded["uid"]

    try:
        billData = await getBillData(uid)
    except Exception:
        logger.exception("checkBillingCycle failed to fetch BillData for uid=%s", uid)
        raise AppHTTPException(status_code=500, detail=SERVER_ERROR_MESSAGE, displayUi=True)

    if billData is None:
        return

    readingDate = billData.get("readingDate")
    billingHistory = billData.get("billingHistory")
    if readingDate is None or not isinstance(billingHistory, list) or not billingHistory:
        logger.warning(
            "checkBillingCycle: incomplete BillData for uid=%s; passing through", uid
        )
        return

    latestEntry = billingHistory[0]
    latestMonth = latestEntry.get("month") if isinstance(latestEntry, dict) else None
    if not isinstance(latestMonth, str) or not latestMonth.strip():
        logger.warning(
            "checkBillingCycle: missing latest billingHistory month for uid=%s; passing through",
            uid,
        )
        return

    try:
        cycleEndDate = getCycleEndDate(int(readingDate), latestMonth)
    except (TypeError, ValueError) as exc:
        logger.warning(
            "checkBillingCycle: invalid cycle fields for uid=%s (%s); passing through",
            uid,
            exc,
        )
        return

    todayPkt = datetime.now(PKT).date()
    if todayPkt > cycleEndDate:
        formattedEnd = cycleEndDate.strftime("%d %b %Y")
        monthsPassed, requiredMonths = getPassedBillingMonths(
            int(readingDate), cycleEndDate, todayPkt
        )
        oneYearPassed = monthsPassed >= 12
        if oneYearPassed:
            raise AppHTTPException(
                status_code=403,
                detail=(
                    f"Welcome back! Since it's been over a year, please upload your latest electricity bill to refresh your account."
                ),
                displayUi=True,
                oneYearPassed=True,
            )
        raise AppHTTPException(
            status_code=403,
            detail=(
                f"Your monthly billing cycle ended on {formattedEnd}. Please submit your previous month's closing units to continue."
            ),
            displayUi=True,
            oneYearPassed=False,
            data={
                "monthsPassed": monthsPassed,
                "requiredMonths": requiredMonths,
            },
        )
