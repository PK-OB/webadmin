from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from starlette.responses import JSONResponse
from ..models import Admin
from ..schemas import (
    RegisterRequest,
    RegisterResponse,
    LoginRequest,
    LoginResponse,
    AuthRequest,
)
from ..database import get_db
from ..middleware.auth import AuthHandler
from dotenv import load_dotenv
import os
import jwt
import bcrypt
import logging

router = APIRouter()
# dotenv에서 불러오기
load_dotenv()
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
# JWT인증 미들웨어 적용
auth = AuthHandler(secret=SECRET_KEY, algorithm=ALGORITHM)

# INFO 로깅
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# 사용자 인증
@router.get("/auth", response_model=AuthRequest)
async def userAuth(
    admin_id: int = Depends(auth.decode_token),  # 토큰에서 ID 추출
    db: Session = Depends(get_db),
):
    # user_id로 실제 유저 데이터를 조회하여 반환
    admin = db.query(Admin).filter(Admin.id == admin_id).first()
    if not admin:
        raise HTTPException(status_code=404, detail="User not found")

    return AuthRequest(
        id=admin.id,
        email=admin.email,
        login_id=admin.login_id,
        name=admin.name,
    )


# refresh_token 발행
@router.get("/refresh_auth", response_model=AuthRequest)
async def refresh_token(
    admin: int = Depends(auth.decode_token), db: Session = Depends(get_db)
):
    try:
        admin = db.query(Admin).filter(Admin.id == admin_id).first()
        if not admin:
            raise HTTPException(status_code=404, detail="User not found")

        new_access_token = auth.create_access_token(admin)
        new_refresh_token = auth.create_refresh_token(admin)

        response_data = {
            "id": admin.id,
            "name": admin.name,
            "login_id": admin.login_id,
            "email": admin.email,
            "access_token": new_access_token,
        }
        response = JSONResponse(content=response_data)
        response.set_cookie(
            key="refresh_token",
            value=new_refresh_token,
            max_age=1209600,
            httponly=True,
            secure=False,
            samesite="Lax",
        )
        return response

    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid refresh token")


# 회원가입 라우트
@router.post("/signup", response_model=RegisterResponse)
async def register(request: RegisterRequest, db: Session = Depends(get_db)):
    try:
        exUser = db.query(Admin).filter(Admin.login_id == request.login_id).first()
        if exUser:
            return JSONResponse(status_code=400, content="이미 사용중인 아이디입니다.")

        db_user = Admin(
            login_id=request.login_id,
            password=bcrypt.hashpw(
                request.password.encode("utf-8"), bcrypt.gensalt()
            ).decode("utf-8"),
            name=request.name,
            email=request.email,
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return RegisterResponse(
            id=db_user.id,
            email=db_user.email,
            login_id=db_user.login_id,
            name=db_user.name,
        )
    except Exception as e:
        logger.error(f"exception: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


# 로그인 라우트
@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    try:
        exUser = db.query(Admin).filter(Admin.login_id == request.login_id).first()
        if not exUser:
            return JSONResponse(
                status_code=400, content={"detail": "아이디가 없습니다."}
            )

        if not bcrypt.checkpw(
            request.password.encode("utf-8"), exUser.password.encode("utf-8")
        ):
            return JSONResponse(
                status_code=400, content={"detail": "잘못된 비밀번호 입니다."}
            )

        access_token = auth.create_access_token(exUser)
        refresh_token = auth.create_refresh_token(exUser)

        response_data = {
            "id": exUser.id,
            "name": exUser.name,
            "login_id": exUser.login_id,
            "email": exUser.email,
            "access_token": access_token,
        }
        response = JSONResponse(content=response_data)
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            max_age=1209600,
            httponly=True,
            secure=False,
            samesite="Lax",
        )
        return response

    except Exception as e:
        logger.error(f"Error occurred: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


# 로그아웃 라우트
@router.post("/logout")
async def logout(
    admin_id: int = Depends(auth.decode_token),  # 토큰에서 ID 추출
    db: Session = Depends(get_db),
):
    try:
        # 현재 사용자 확인
        current_user = db.query(Admin).filter(Admin.id == admin_id).first()
        if not current_user:
            raise HTTPException(status_code=404, detail="User not found")

        # refresh_token 필드를 None으로 설정
        current_user.refresh_token = None
        db.add(current_user)  # 객체 자체를 추가
        db.commit()

        # 로그아웃 응답 및 쿠키 삭제
        response = JSONResponse(content={"message": "Successfully logged out"})
        response.delete_cookie(key="refresh_token")
        return response

    except Exception as e:
        logger.error(f"Logout exception: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
