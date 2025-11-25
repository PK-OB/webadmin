from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import datetime, timedelta
from ..database import get_db
from ..models import RepellentData, Admin, SpeciesCounts
import logging
from dotenv import load_dotenv
import os
from ..middleware.auth import AuthHandler
from ..schemas.repellent_data import RepellentDataRequest

router = APIRouter()
load_dotenv()
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
auth = AuthHandler(secret=SECRET_KEY, algorithm=ALGORITHM)

logger = logging.getLogger(__name__)


@router.get("/day-detection-bar-chart")
async def get_day_detection_bar_chart(
    db: Session = Depends(get_db),
    admin_id: int = Depends(auth.decode_token)
):
    admin = db.query(Admin).filter(Admin.id == admin_id).first()
    if not admin:
        raise HTTPException(status_code=403, detail="관리자 권한이 필요합니다.")
    
    try:
        # 시간대별 탐지 횟수를 저장할 딕셔너리 초기화
        time_slots = {
            "06 ~ 08시": 0, "08 ~ 10시": 0, "10 ~ 12시": 0,
            "12 ~ 14시": 0, "14 ~ 16시": 0, "16 ~ 18시": 0,
            "18 ~ 20시": 0, "20 ~ 22시": 0, "22 ~ 24시": 0,
            "24 ~ 02시": 0, "02 ~ 04시": 0, "04 ~ 06시": 0
        }

        # datetime.utcnow()를 기준으로 하루 설정: 자정(00:00)
        today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        tomorrow_start = today_start + timedelta(days=1)

        # detection_time이 오늘인 데이터만 필터링
        detections = db.query(
            extract('hour', RepellentData.detection_time).label("hour"),
            func.count().label("count")
        ).filter(
            RepellentData.detection_time >= today_start,
            RepellentData.detection_time < tomorrow_start
        ).group_by("hour").all()

        # 2시간 간격으로 탐지 횟수 분류
        for detection in detections:
            hour = int(detection.hour)
            count = detection.count

            if 6 <= hour < 8:
                time_slots["06 ~ 08시"] += count
            elif 8 <= hour < 10:
                time_slots["08 ~ 10시"] += count
            elif 10 <= hour < 12:
                time_slots["10 ~ 12시"] += count
            elif 12 <= hour < 14:
                time_slots["12 ~ 14시"] += count
            elif 14 <= hour < 16:
                time_slots["14 ~ 16시"] += count
            elif 16 <= hour < 18:
                time_slots["16 ~ 18시"] += count
            elif 18 <= hour < 20:
                time_slots["18 ~ 20시"] += count
            elif 20 <= hour < 22:
                time_slots["20 ~ 22시"] += count
            elif 22 <= hour < 24:
                time_slots["22 ~ 24시"] += count
            elif 0 <= hour < 2:
                time_slots["24 ~ 02시"] += count
            elif 2 <= hour < 4:
                time_slots["02 ~ 04시"] += count
            elif 4 <= hour < 6:
                time_slots["04 ~ 06시"] += count

        return {"time_slots": time_slots}
    except Exception as e:
        logger.error(f"exception: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@router.get("/month-detection-bar-chart")
async def get_month_detection_bar_chart(
    db: Session = Depends(get_db),
    admin_id: int = Depends(auth.decode_token)
):
    admin = db.query(Admin).filter(Admin.id == admin_id).first()
    if not admin:
        raise HTTPException(status_code=403, detail="관리자 권한이 필요합니다.")
    
    try:
        # 월별 탐지 횟수를 저장할 딕셔너리 초기화
        monthly_detections = {
            "1월": 0, "2월": 0, "3월": 0, "4월": 0, "5월": 0, "6월": 0,
            "7월": 0, "8월": 0, "9월": 0, "10월": 0, "11월": 0, "12월": 0
        }

        # detection_time의 월 부분을 기준으로 탐지 횟수 집계
        detections = db.query(
            extract('month', RepellentData.detection_time).label("month"),
            func.count().label("count")
        ).group_by("month").all()

        # 월별 탐지 횟수 분류
        for detection in detections:
            month = int(detection.month)
            count = detection.count

            # 월을 "1월" 형식의 키로 매핑하여 카운트 추가
            monthly_detections[f"{month}월"] += count

        return {"monthly_detections": monthly_detections}
    except Exception as e:
        logger.error(f"exception: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


# 공통 쿼리 함수, 농장.id로 탐지시간, 타입, 횟수 가져오기
def get_repellent_data_by_farm_id(db: Session, farm_id: int):
    return (
        db.query(
            RepellentData.detection_date.label("detectedAt"),  # 탐지시간
            RepellentData.detection_type.label("detectionType"),  # 탐지 유형
            func.count(RepellentData.id).label("count"),  # 횟수
        )
        .join(RepellentDevice, RepellentData.repellent_device_id == RepellentDevice.id)
        .filter(RepellentDevice.farm_id == farm_id)  # 농장.id == 기계.농장.id
        .group_by(RepellentData.detection_date, RepellentData.detection_type)  # 그룹화
        .all()
    )


def get_repellent_data_by_device_id(db: Session, device_id: int):
    return (
        db.query(
            RepellentData.detection_date.label("detectedAt"),  # 탐지시간
            RepellentData.detection_type.label("detectionType"),  # 탐지 유형
            func.count(RepellentData.id).label("count"),  # 횟수
        )
        .join(RepellentDevice, RepellentData.repellent_device_id == RepellentDevice.id)
        .filter(RepellentDevice.device_id == device_id)  # 농장.id == 기계.농장.id
        .group_by(RepellentData.detection_date, RepellentData.detection_type)  # 그룹화
        .all()
    )


# 최근 소리 정보 가져오기
def get_recent_sounds_by_device_id(db: Session, device_id: int, limit: int = 4):
    return (
        db.query(
            RepellentData.detection_time.label("detectionTime"),
            RepellentData.re_detection_minutes.label("reDetectionMinutes"),
            RepellentSound.name.label("repellentSound"),
        )
        .join(RepellentSound, RepellentData.repellent_sound_id == RepellentSound.id)
        .filter(RepellentData.repellent_device_id == device_id)
        .order_by(RepellentData.detection_time.desc())
        .limit(limit)
        .all()
    )


# farmId 요약 or 세부 데이터 생성
def create_farm_data_response(db: Session, farmId: int, detailed: bool = False):
    day_by_detection_list = get_repellent_data_by_farm_id(db, farmId)

    detection_list = [
        DetectionListResponse(
            detectedAt=item.detectedAt.strftime("%Y-%m-%d"),
            detectionType=item.detectionType,
            count=item.count,
        )
        for item in day_by_detection_list
    ]
    response = {"dayByDetectionList": detection_list}
    if not detailed:
        response["reDetectionTimeAvg"] = 13
        response["rePellentSoundName"] = "소리명"

    return response


# 공통 데이터 처리 함수
def create_detection_response(data, response_model):
    return [response_model(**item._asdict()) for item in data]


@router.post("/repellent-data")
async def repellent_data(request: RepellentDataRequest, db: Session = Depends(get_db)):
    try:
        # 날짜+시간을 객체로 변환
        def parse_datetime(date_part: str, time_part: str):
            return datetime.strptime(f"{date_part} {time_part.strip()}", "%Y-%m-%d %H:%M:%S")
            
        gateway = db.query(Gateway).filter_by(serial_id=request.gatewayId).first()
        if not gateway:
            raise HTTPException(status_code=404, detail="Gateway not found")

        date_part, time_part = request.timestamp.split(",")
        detection_datetime = parse_datetime(date_part, time_part)

        db_data = RepellentData(
            detection_date=detection_datetime.date(),
            detection_num=request.detectedCount,
            detection_time=detection_datetime,  # `datetime` 객체로 저장
            gateway_id=gateway.serial_id,
            re_detection_minutes=5,
            repellent_device_id=request.nodeId,
            repellent_sound_id=1,  # 실제 데이터 사용 시 변경 필요
            detection_type=request.detectionType,
        )
        db.add(db_data)
        db.commit()
        db.refresh(db_data)
        return {"message": "Data created successfully"}

    except Exception as e:
        logger.error(f"Error occurred: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@router.get("/repellent-data/main")
async def get_repellent_data_main(farmId: int, db: Session = Depends(get_db)):
    try:
        return create_farm_data_response(db, farmId)

    except Exception as e:
        logger.error(f"Error occurred: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@router.get("/repellent-data/detail/group-farm/farm/{farmId}")
async def get_group_farm_data(farmId: int, db: Session = Depends(get_db)):
    try:
        return create_farm_data_response(db, farmId, detailed=True)

    except Exception as e:
        logger.error(f"Error occurred: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@router.get("/repellent-data/detail/group-time/farm/{farmId}")
async def get_group_time_data(farmId: int, db: Session = Depends(get_db)):
    try:
        data = get_repellent_data_by_farm_id(db, farmId)
        return create_detection_response(data, DetectionListResponse)

    except Exception as e:
        logger.error(f"Error occurred: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@router.get("/repellent-data/detail/group-detection-device/farm/{farmId}")
async def get_group_detection_device_data(farmId: int, db: Session = Depends(get_db)):
    try:
        data = get_repellent_data_by_farm_id(db, farmId)
        return create_detection_response(data, RepellentDeviceDetectionSummary)

    except Exception as e:
        logger.error(f"Error occurred: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@router.get("/repellent-data/detail/detection-device-id/{detectionDeviceId}")
async def get_detection_device_data(
    detectionDeviceId: int, db: Session = Depends(get_db)
):
    try:
        data = get_repellent_data_by_device_id(db, detectionDeviceId)
        return create_detection_response(data, DetectionListResponse)

    except Exception as e:
        logger.error(f"Error occurred: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@router.get("/repellent-data/detail/detection/detection-device-id/{detectionDeviceId}")
async def get_recent_sounds_data(detectionDeviceId: int, db: Session = Depends(get_db)):
    try:
        data = get_recent_sounds_by_device_id(db, detectionDeviceId)
        return create_detection_response(
            data, ReDetectionMinutesAndRepellentSoundResponse
        )

    except Exception as e:
        logger.error(f"Error occurred: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@router.get("/map")
async def get_species_map(db: Session = Depends(get_db)):
    try:
        # species 테이블에서 컬럼명만 추출 (id 제외)
        cols = [c.name for c in SpeciesCounts.__table__.columns if c.name != "id"]
        by_id = {str(i+1): {"code": name, "ko": name} for i, name in enumerate(cols)}

        return {"by_id": by_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))