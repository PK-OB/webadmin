from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..models import Member
from ..schemas import LoginRequest, RegisterRequest, LoginResponse
from ..database import get_db

router = APIRouter()


@router.get("/gateway/valid/serial-id")
async def check_gateway_serial_id(serialId: str, db: Session = Depends(get_db)):
    try:
        exists = db.query(Gateway).filter_by(serial_id=serialId).first() is not None
        return SerialIdCheckResponse(isSerialIdExists=exists)
    except Exception as e:
        print(f"Error occurred: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
