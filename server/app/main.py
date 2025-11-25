from fastapi import FastAPI
from config.swagger_config import swagger_ui_parameters
from fastapi.middleware.cors import CORSMiddleware
from .routers import (
    farm_router,
    auth_router,
    gateway_router,
    repellent_data_router,
    repellent_device_router,
    user_info_router
)

# FastAPI 애플리케이션 설정
app = FastAPI(swagger_ui_parameters=swagger_ui_parameters)


# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://222.116.135.70:3000"],  # 프론트엔드 도메인
    allow_credentials=True,
    allow_methods=["*"],  # 허용할 HTTP 메서드 (GET, POST 등)
    allow_headers=["*"],  # 허용할 HTTP 헤더
)

# 라우터 설정
app.include_router(auth_router.router, prefix="/api/v2/auth", tags=["Auth"])
app.include_router(farm_router.router, prefix="/api/v2/farm", tags=["Farm"])
app.include_router(gateway_router.router, prefix="/api/v2/gateway", tags=["Gateway"])
app.include_router(
    repellent_data_router.router, prefix="/api/v2/repellentdata", tags=["Repellent Data"]
)
app.include_router(
    repellent_device_router.router, prefix="/api/v2/repellentdevice", tags=["Repellent Device"]
)
app.include_router(
    user_info_router.router, prefix="/api/v2/userinfo", tags=["Repellent Member"]
)
