from typing import List, Dict
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..models import Admin, Member, Farm
from ..schemas.member import FarmLite, MemberWithFarms
from ..database import get_db
from ..middleware.auth import AuthHandler
from dotenv import load_dotenv
import os
import logging

router = APIRouter()
load_dotenv()
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
# JWT인증 미들웨어 적용
auth = AuthHandler(secret=SECRET_KEY, algorithm=ALGORITHM)

# INFO 로깅
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# 회원 정보 리스트 
@router.get("/user_info", response_model=List[MemberWithFarms])
async def list_members_with_farms(
    response: Response,
    admin_id: int = Depends(auth.decode_token), 
    db: Session = Depends(get_db),
    q: str | None = None,   # 이름 검색
    limit: int = 100,       # 페이지 크기
    offset: int = 0         # 오프셋
):
    
    # userid로 admin 데이터 조회하여 반환
    admin = db.query(Admin).filter(Admin.id == admin_id).first()
    if not admin:
        raise HTTPException(status_code=404, detail="User not found")

    # total 계산
    total_q = db.query(func.count(Member.id))
    if q:
        total_q = total_q.filter(Member.name.contains(q))
    total = total_q.scalar() or 0
    logger.info("user_info total=%s", total)

    # 멤버 페이지
    member_q = db.query(Member.id, Member.name)
    if q:
        member_q = member_q.filter(Member.name.contains(q))
    member_rows = (
        member_q.order_by(Member.id.asc())
                .limit(limit)
                .offset(offset)
                .all()
    )
    if not member_rows:
        return []

    member_ids = [mid for (mid, _) in member_rows]

    # 해당 멤버들의 농장 조회
    farm_rows = (
        db.query(
            Farm.member_id, 
            Farm.id, 
            Farm.name, 
            Farm.address, 
            Farm.farm_type, 
            Farm.gateway_id
        )
        .filter(Farm.member_id.in_(member_ids))
        .order_by(Farm.member_id.asc(), Farm.id.asc())
        .all()
    )
    farms_by_member: Dict[int, List[FarmLite]] = {mid: [] for mid in member_ids}
    for member_id_fk, fid, fname, addr, ftype, gwid in farm_rows:
        farms_by_member.setdefault(member_id_fk, []).append(
            FarmLite(
                id=fid,
                name=fname or "",
                address=addr,
                farm_type=ftype,
                gateway_id=gwid
            )
        )

    # 응답 조립 후 하나의 스키마 반환
    members: List[MemberWithFarms] = [
        MemberWithFarms(
            id=mid, 
            name=mname,
            farms=farms_by_member.get(mid, [])
        )
        for (mid, mname) in member_rows
    ]

    return members