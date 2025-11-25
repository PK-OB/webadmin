from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..models import Member
from ..schemas import LoginRequest, RegisterRequest, LoginResponse
from ..database import get_db

router = APIRouter()


@router.get("/valid/serial-id")
async def check_device_serial_id(
    serialId: str, farmId: int, db: Session = Depends(get_db)
):
    try:
        exists = (
            db.query(RepellentDevice)
            .filter_by(serial_id=serialId, farm_id=farmId)
            .first()
            is not None
        )
        return SerialIdCheckResponse(isSerialIdExists=exists)
    except Exception as e:
        print(f"Error occurred: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
