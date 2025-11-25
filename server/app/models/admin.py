from sqlalchemy import Column, Integer, String, DateTime, func, Enum
from sqlalchemy.orm import validates, relationship
from .base import Base
import enum



class Admin(Base):
    __tablename__ = "admin"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(254), nullable=False, unique=True)
    login_id = Column(String(50), nullable=False, unique=True)
    name = Column(String(100), nullable=False)
    password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now(), nullable=False )

    def __init__(self, email: str, login_id: str, name: str, password: str):
        self.email = email
        self.login_id = login_id
        self.name = name
        self.password = password

    @validates("email")
    def validate_email(self, key: str, email: str) -> str:
        assert "@" in email, "유효한 이메일 주소가 아닙니다."
        return email

    @validates("login_id")
    def validate_login_id(self, key: str, login_id: str) -> str:
        assert len(login_id) >= 5, "로그인 ID는 5자 이상이어야 합니다."
        return login_id

    @validates("password")
    def validate_password(self, key: str, password: str) -> str:
        assert len(password) >= 5, "비밀번호는 5자 이상이어야 합니다."
        return password
