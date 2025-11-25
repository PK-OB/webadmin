# ── Standard Library ────────────────────────────────────────────────────────────
import logging
import os
from datetime import datetime, date, time as dtime, timedelta

# ── Third-Party ────────────────────────────────────────────────────────────────
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.encoders import jsonable_encoder
from sqlalchemy import Float, and_, cast, extract, func
from sqlalchemy.orm import Session
from zoneinfo import ZoneInfo
from typing import Optional

# ── Local Application ──────────────────────────────────────────────────────────
from ..database import get_db
from ..middleware.auth import AuthHandler
from ..models import (
    Admin,
    Farm,
    Gateway,
    Member,
    RepellentData,
    RepellentDevice,
    RepellentSound,
    SpeciesCounts
)
from ..utils.region_coordinates import get_region_coordinates
from .repellent_data_router import get_species_map

router = APIRouter()
load_dotenv()
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
# JWT인증 미들웨어 적용
auth = AuthHandler(secret=SECRET_KEY, algorithm=ALGORITHM)

# INFO레벨 로깅
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# 관리자 권한 검사
def require_admin(
    db: Session = Depends(get_db),
    admin_id: int = Depends(auth.decode_token)
):
    admin = db.query(Admin).filter(Admin.id == admin_id).first()
    if not admin:
        raise HTTPException(status_code=403, detail="관리자 권한이 필요합니다.")
    return admin

# 전국 지역 농장 현황 보여주기(농장 개수, 탐지 수, 기기 수, 회원 수)
@router.get("/state")
async def get_farm_data(
    db: Session = Depends(get_db),
    _admin = Depends(require_admin)):

    try:
        farms_count = db.query(func.count(Farm.id)).scalar()
        devices_count = db.query(func.count(RepellentDevice.id)).scalar()
        detection_count = db.query(func.count(RepellentData.id)).scalar()
        users_count = db.query(func.count(Member.id)).scalar()

        result = {
            "total_farm": farms_count,
            "total_devices": devices_count,
            "detection_num": detection_count,
            "total_user": users_count,
        }
        return {"data": result}
    except HTTPException:
        # 의도된 에러는 그대로 전달
        raise
    except Exception as e:
        logger.exception(f"unhandled error in /state: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@router.get("/animal-chart")
async def get_animal_chart(
    db: Session = Depends(get_db),
    _admin = Depends(require_admin)
):
    try:    
        # 전체 탐지 횟수
        total_detections = db.query(func.count(RepellentData.id)).scalar() or 0

        # Camera 탐지 횟수
        camera_detections = (
            db.query(func.count(RepellentData.id))
            .filter(RepellentData.detection_type == "Camera")
            .scalar()
        ) or 0

        # PIR 탐지 횟수
        pir_detections = (
            db.query(func.count(RepellentData.id))
            .filter(RepellentData.detection_type == "PIR")
            .scalar()
        ) or 0

        # species_id 기준으로 동물별 탐지 횟수 집계
        rows = (
            db.query(
                RepellentData.species_id.label("species_id"),
                func.count(RepellentData.id).label("cnt"),
            )
            .group_by(RepellentData.species_id)
            .all()
        )

        # 결과 dictionary 반환
        animal_counts = {
            (str(r.species_id) if r.species_id is not None else "species_unknown"): r.cnt
            for r in rows
        }

        # 동물별 탐지 횟수 계산
        animal_percentages = {
            species: (count / total_detections * 100) if total_detections else 0
            for species, count in animal_counts.items()
        }

        # 최종 결과 반환
        return {
            "animal_counts": animal_counts,            # species_id별 탐지 횟수
            "animal_percentages": animal_percentages,  # 비율
            "Camera_detections": camera_detections,    # Camera 탐지 횟수
            "PIR_detections": pir_detections,          # PIR 탐지 횟수
            "total_detections": total_detections,      # 총 탐지 횟수
        }

    except HTTPException:
        # 의도된 에러는 그대로 전달
        raise
    except Exception as e:
        logger.error(f"Exception: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal Server Error")

# Sensor(유해조수 탐지비율)
@router.get("/sensor-chart")
async def get_sensor_chart(
    db: Session = Depends(get_db),
    admin_id: int = Depends(auth.decode_token)
):
    admin = db.query(Admin).filter(Admin.id == admin_id).first()
    try:
        if admin:
            # 사용하고자 하는 센서 카테고리
            categories = ["PIR", "Camera"]

            sensor_counts = {}
            total_detections = db.query(func.count(RepellentData.id)).scalar()

            # 센서별 탐지 횟수 계산
            for category in categories:
                count = (
                    db.query(RepellentData)
                    .filter(RepellentData.detection_type == category)
                    .count()
                )
                sensor_counts[category] = count

            # 각 센서의 탐지 비율 계산
            sensor_percentages = {
                category: (count / total_detections * 100) if total_detections > 0 else 0
                for category, count in sensor_counts.items()
            }

            return {
                "sensor_counts": sensor_counts,  # 각 센서별 탐지 횟수
                "sensor_percentages": sensor_percentages,  # 센서별 탐지 비율
                "total_detections": total_detections,  # 총 탐지 횟수
            }
        else:
            raise HTTPException(status_code=403, detail="관리자 권한이 필요합니다.")
    except Exception as e:
        logger.error(f"exception: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

        
# RegionData(탐지율 전체순위)
@router.get("/region-chart")
async def get_region_chart(
    db: Session = Depends(get_db),
    _admin = Depends(require_admin)):
    try:
        
        region_coordinates = get_region_coordinates()
        region_counts = {}
        total_counts = 0

        # 지역별 탐지 횟수 계산
        for region, coords in region_coordinates.items():
            lat_min = coords.get("lat_min")
            lat_max = coords.get("lat_max")
            lng_min = coords.get("lng_min")
            lng_max = coords.get("lng_max")

            if (
                lat_min is not None
                and lat_max is not None
                and lng_min is not None
                and lng_max is not None
            ):
                count = (
                    db.query(RepellentDevice)
                    .filter(
                        RepellentDevice.latitude.between(lat_min, lat_max),
                        RepellentDevice.longitude.between(lng_min, lng_max),
                    )
                    .count()
                )
                region_counts[region] = count
                total_counts += count
            else:
                logger.warning(f"잘못된 위도, 경도: ${region}")

        if total_counts == 0:
            return {
                "region_counts": region_counts,
                "total_counts": total_counts,
                "region_percentages": {},
            }

        # 각 지역별 횟수 계산
        region_percentages = {
            region: (count / total_counts * 100) if total_counts > 0 else 0
            for region, count in region_counts.items()
        }

        return {
            "region_counts": region_counts,
            "total_counts": total_counts,
            "region_percentages": region_percentages,
        }
    except HTTPException:
        # 의도된 에러는 그대로 전달
        raise
    except Exception as e:
        logger.error(f"exception: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


# Activate(정상작동중인 기기)
@router.get("/activate-chart")
async def get_activate_chart(
    db: Session = Depends(get_db),
    _admin = Depends(require_admin)):
    try:
        # 전체 기기 수 (없으면 0)
        total_device = db.query(RepellentDevice).count() or 0

        # 활성화된 기기 수 (없으면 0)
        activated_count = (
            db.query(RepellentDevice)
            .filter(RepellentDevice.is_activated == True)
            .count()
        ) or 0

        # 에러 기기 수 계산(전체 - 활성화된 기기 수)
        error_count = max(total_device - activated_count, 0)

        activate_counts = {
            "activated": activated_count,
            "error": error_count,
        }

        activate_percentages = {
            "activated": round((activated_count / total_device * 100), 2) if total_device else 0.0,
            "error": round((error_count / total_device * 100), 2) if total_device else 0.0,
        }

        return {
            "activate_counts": activate_counts,
            "activate_percentages": activate_percentages,
            "total_device": total_device or 0,
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"exception: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal Server Error")

# Species 테이블에서 종 컬럼만 자동 추출
def _get_species_columns_names():
    exclude_names = {
        "id", "created_at", "updated_at", "createdAt", "updatedAt",
        "farm_id", "farmId", "member_id", "memberId",
    }
    names = []
    for col in SpeciesCounts.__table__.columns:
        name = col.name
        if name in exclude_names:
            continue
        try:
            pytype = col.type.python_type
        except Exception:
            continue
        if pytype in (int, float):
            names.append(name)
    return names

# 지역별 동유해조수 탐지 차트
@router.get("/detail-animal-chart")
async def get_detail_region_chart(
    region: str = Query(...), 
    db: Session = Depends(get_db),
    _admin = Depends(require_admin)
):
    try:
        # 지역 좌표 확인
        region_coordinates = get_region_coordinates()
        coords = region_coordinates.get(region)
        print(coords)
        if not coords:
            raise HTTPException(status_code=400, detail=f"잘못된 지역 이름입니다: {region}")

        lat_min, lat_max = coords.get("lat_min"), coords.get("lat_max")
        lng_min, lng_max = coords.get("lng_min"), coords.get("lng_max")
        if None in (lat_min, lat_max, lng_min, lng_max):
            raise HTTPException(status_code=400, detail="지역 좌표 데이터가 누락되었습니다.")
        
        # 종 컬럼 목록 수집
        species_cols = _get_species_columns_names()
        if not species_cols:
            return {
                "animal_counts": {},
                "animal_percentages": {},
                "total_detections": 0,
                "lat_lng": [],
                "region_count": 0,
            }
        
        # 지역 필터링
        lat_col = cast(RepellentData.latitude, Float)
        lng_col = cast(RepellentData.longitude, Float)
        base_filter = [
            RepellentData.latitude.isnot(None),
            RepellentData.longitude.isnot(None),
            lat_col.between(lat_min, lat_max),
            lng_col.between(lng_min, lng_max),
            RepellentData.species_id.isnot(None),
        ]
        
        # 쿼리로 종별 합계 가져오기
        sum_exprs = [func.coalesce(func.sum(getattr(SpeciesCounts, name)), 0).label(name) 
            for name in species_cols
        ]

        # SpeciesCounts 테이블 조인 후 지역 필터링 적용
        sums_rows = (
            db.query(*sum_exprs)
                .select_from(RepellentData)
                .join(SpeciesCounts, RepellentData.species_id == SpeciesCounts.id)
                .filter(*base_filter)
                .one()
        )

        # dict 구성
        animal_counts = {name: int(sums_rows[idx] or 0) for idx, name in enumerate(species_cols)}

        # total_detections = 모든 종 개체수 합
        total_detections = int(sum(animal_counts.values()))

        # 비율 계산
        if total_detections > 0:
            animal_percentages = {
                name: (cnt / total_detections * 100.0) for name, cnt in animal_counts.items()
            }
        else:
            animal_percentages = {name: 0.0 for name in species_cols}

        # 지역 필터에 부합하는 RepellentData 위경도 수집
        latlng_rows = (
            db.query(RepellentData.latitude, RepellentData.longitude)
                .filter(*base_filter)
                .all()
        )
        lat_lng = jsonable_encoder([
            {"latitude": r[0], "longitude": r[1]}
            for r in latlng_rows
            if [0] is not None and r[1] is not None
        ])

        region_count = total_detections

        return {
            "animal_counts": animal_counts,                 # { 'bulbul': 12, 'crow': 5, ... } (개체수 합)
            "animal_percentages": animal_percentages,       # { 'bulbul': 70.58, ... } (%)
            "total_detections": total_detections,           # 전체 개체수 합
            "lat_lng": lat_lng,                             # 포인트 목록
            "region_count": region_count,                   # = total_detections (정의 통일)
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Exception: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal Server Error")


@router.get("/detail-animal-sound")
async def get_detail_sound_chart(
    region: str = Query(...),
    db: Session = Depends(get_db),
    _admin = Depends(require_admin)
):
    try:
        # 지역 좌표 확인
        region_coordinates = get_region_coordinates()
        coords = region_coordinates.get(region)
        # print(coords)
        if not coords:
            raise HTTPException(status_code=400, detail=f"잘못된 지역 이름입니다: {region}")

        lat_min, lat_max = coords.get("lat_min"), coords.get("lat_max")
        lng_min, lng_max = coords.get("lng_min"), coords.get("lng_max")
        if None in (lat_min, lat_max, lng_min, lng_max):
            raise HTTPException(status_code=400, detail="지역 좌표 데이터가 누락되었습니다.")

        # 지역 필터 (RepellentData의 위경도 사용)
        lat_col = cast(RepellentData.latitude, Float)
        lng_col = cast(RepellentData.longitude, Float)
        base_filter = [
            RepellentData.latitude.isnot(None),
            RepellentData.longitude.isnot(None),
            lat_col.between(lat_min, lat_max),
            lng_col.between(lng_min, lng_max),
            RepellentData.repellent_sound_id.isnot(None),
        ]

        # 사운드 이름별 집계 (지역 한정) - sound_name이 NULL인 건 제외
        rows = (
            db.query(
                RepellentSound.sound_name.label("name"),
                func.count(RepellentData.id).label("cnt"),
            )
            .select_from(RepellentData)
            .join(RepellentSound, RepellentData.repellent_sound_id == RepellentSound.id)
            .filter(*base_filter, RepellentSound.sound_name.isnot(None))
            .group_by(RepellentSound.sound_name)
            .all()
        )
        
        sound_counts = {r.name: int(r.cnt or 0) for r in rows}
        
        total_sound_detections = int(sum(sound_counts.values()))
        logger.debug(f"[detail-sound-chart] total_sound_detections: {total_sound_detections}")


        if total_sound_detections > 0:
            sound_percentages = {
                name: (cnt / total_sound_detections * 100.0)
                for name, cnt in sound_counts.items()
            }
        else:
            sound_percentages = {name: 0.0 for name in sound_counts.keys()}

        # 지도 포인트 (지역 한정)
        latlng_rows = (
            db.query(RepellentData.latitude, RepellentData.longitude)
              .select_from(RepellentData)
              .join(RepellentSound, RepellentData.repellent_sound_id == RepellentSound.id)
              .filter(*base_filter, RepellentSound.sound_name.isnot(None))
              .all()
        )

        lat_lng = jsonable_encoder([
            {"latitude": r[0], "longitude": r[1]}
            for r in latlng_rows
            if r[0] is not None and r[1] is not None
        ])

        region_count = total_sound_detections

        return {
            "sound_counts": sound_counts,                         # {'총소리': 12, '경보음': 5, ...}
            "sound_percentages": sound_percentages,               # {'총소리': 70.58, ...}
            "total_sound_detections": total_sound_detections,     # 합계
            "lat_lng": lat_lng,                                   # 포인트
            "region_count": region_count,                         # = total_sound_detections
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Exception: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal Server Error")

@router.get("/day-detection-bar-chart")
async def get_day_detection_bar_chart(
    db: Session = Depends(get_db),
    _admin = Depends(require_admin),
    target_date: Optional[date] = Query(
        None, description="기준 일자 (YYYY-MM-DD). 없으면 오늘(KST)."
    ),
):
    try:
        kst = ZoneInfo("Asia/Seoul")
        utc = ZoneInfo("UTC")

        # 오늘 날짜(KST)
        base_date = target_date or datetime.now(tz=kst).date()
        start_kst = datetime.combine(base_date, dtime(0, 0, 0, tzinfo=kst))
        end_kst   = start_kst + timedelta(days=1)
        now_kst   = datetime.now(tz=kst)

        # DB 저장이 UTC라는 가정 하에 KST→UTC 변환 (UTC로 범위 필터)
        start_utc = start_kst.astimezone(utc)
        end_utc   = end_kst.astimezone(utc)

        # 2시간 슬롯 초기화 (레이블 고정 순서)
        slot_labels = [
            "24 ~ 02시", "02 ~ 04시", "04 ~ 06시",
            "06 ~ 08시", "08 ~ 10시", "10 ~ 12시",
            "12 ~ 14시", "14 ~ 16시", "16 ~ 18시",
            "18 ~ 20시", "20 ~ 22시", "22 ~ 24시",
        ]
        time_slots = {label: 0 for label in slot_labels}

        # MySQL/MariaDB: UTC→KST 변환 후 hour 추출
        hour_expr = func.hour(func.convert_tz(RepellentData.detection_time, '+00:00', '+09:00'))
        detections = (
            db.query(hour_expr.label("hour"), func.count().label("count"))
            .filter(
                RepellentData.detection_time >= start_utc,
                RepellentData.detection_time <  end_utc,
            )
            .group_by(hour_expr)
            .all()
        )

        # 2시간 간격으로 탐지 횟수 분류
        for row in detections:
            if row.hour is None: 
                continue
            hour = int(row.hour)
            cnt  = int(row.count or 0)

            if   6 <= hour < 8:  time_slots["06 ~ 08시"] += cnt
            elif 8 <= hour < 10: time_slots["08 ~ 10시"] += cnt
            elif 10 <= hour < 12: time_slots["10 ~ 12시"] += cnt
            elif 12 <= hour < 14: time_slots["12 ~ 14시"] += cnt
            elif 14 <= hour < 16: time_slots["14 ~ 16시"] += cnt
            elif 16 <= hour < 18: time_slots["16 ~ 18시"] += cnt
            elif 18 <= hour < 20: time_slots["18 ~ 20시"] += cnt
            elif 20 <= hour < 22: time_slots["20 ~ 22시"] += cnt
            elif 22 <= hour < 24: time_slots["22 ~ 24시"] += cnt
            elif 0  <= hour < 2:  time_slots["24 ~ 02시"] += cnt
            elif 2  <= hour < 4:  time_slots["02 ~ 04시"] += cnt
            elif 4  <= hour < 6:  time_slots["04 ~ 06시"] += cnt

        # 롤오버(=자정)까지 남은 초
        seconds_until_rollover = max(0, int((end_kst - now_kst).total_seconds()))

        payload = {
            "date": base_date.isoformat(),
            "window": {
                "start_kst": start_kst.isoformat(),
                "end_kst": end_kst.isoformat(),
                "server_now_kst": now_kst.isoformat(),
                "seconds_until_rollover": seconds_until_rollover,
                "next_rollover_kst": end_kst.isoformat(),
            },
            "time_slots": time_slots,
        }
        logger.info("[day-detection] payload keys=%s", list(payload.keys()))
        logger.info("[day-detection] window=%s", payload["window"])
        return payload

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

@router.get("/species-map")
async def proxy_species_map(db: Session = Depends(get_db)):
    return await get_species_map(db)