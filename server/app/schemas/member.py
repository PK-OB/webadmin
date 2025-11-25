from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional

# signup req
class RegisterRequest(BaseModel):
    login_id: str = Field(
        ...,
        min_length=5,
        max_length=50,
        description="로그인 ID는 5자 이상 50자 이하이어야 합니다.",
    )
    password: str = Field(
        ...,
        min_length=6,
        max_length=255,
        description="비밀번호는 6자 이상이어야 합니다.",
    )
    name: str = Field(
        ...,
        min_length=1,
        max_length=100,
        description="이름은 1자 이상 100자 이하이어야 합니다.",
    )
    email: EmailStr = Field(..., description="유효한 이메일 주소여야 합니다.")


class RegisterResponse(BaseModel):
    id: int
    email: str
    login_id: str
    name: str


# /login req
class LoginRequest(BaseModel):
    login_id: str
    password: str


# /login res
class LoginResponse(BaseModel):
    id: int
    name: str
    login_id: str
    email: str
    access_token: str


# /auth req
class AuthRequest(BaseModel):
    id: int
    email: str
    name: str
    login_id: str

# user info response
class FarmLite(BaseModel):
    id: int
    name: str
    address: Optional[str] = None
    farm_type: Optional[str] = None
    gateway_id: Optional[int] = None

class MemberWithFarms(BaseModel):
    id: int
    name: str
    farms: List[FarmLite] = []
    
