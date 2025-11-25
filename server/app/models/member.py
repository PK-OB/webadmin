from __future__ import annotations

import re
from typing import Optional

from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import validates, relationship

from .base import Base

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_RE = re.compile(r"^[0-9+\-() ]{6,20}$")  # 숫자/기호 허용, 6~20자


class Member(Base):
    __tablename__ = "member"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    email = Column(String(255), nullable=False, unique=True)
    login_id = Column(String(255), nullable=False, unique=True)
    name = Column(String(255), nullable=False)
    password = Column(String(255), nullable=False)
    phone_number = Column(String(20), nullable=True)

    # relationship 설정
    farms = relationship("Farm", back_populates="member")
    repellent_data = relationship("RepellentData", back_populates="member")

    def __init__(self, email: str, login_id: str, name: str, password: str, phone_number: Optional[str] = None):
        self.email = email
        self.login_id = login_id
        self.name = name
        self.password = password
        self.phone_number = phone_number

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

    @validates("phone_number")
    def validate_phone(self, key: str, phone: Optional[str]) -> Optional[str]:
        if not phone:
            return phone
        assert PHONE_RE.match(phone), "전화번호 형식이 올바르지 않습니다."
        return phone

    def __repr__(self) -> str:
        return f"<Member id={self.id} login_id={self.login_id!r} email={self.email!r}>"