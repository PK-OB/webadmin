from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import validates, relationship
from .base import Base


class RepellentDevice(Base):
    __tablename__ = "repellent_device"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    is_activated = Column(Boolean, default=False, nullable=True)

    farm_id = Column(Integer, ForeignKey("farm.id"), nullable=True, index=True)
    member_id = Column(Integer, ForeignKey("member.id"), nullable=False, index=True, default=1)

    latitude = Column(String(255), nullable=False)
    longitude = Column(String(255), nullable=False)
    name = Column(String(100), nullable=False)
    serial_id = Column(String(255), unique=True, nullable=False)

    created_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, nullable=True)

    farm = relationship("Farm", back_populates="devices")

    repellent_data = relationship("RepellentData", back_populates="repellent_device")

    @validates("latitude")
    def validate_latitude(self, _, latitude: str):
        # DB에 문자열로 저장되지만, 값 검증은 숫자 범위로 체크
        val = float(latitude)
        assert -90.0 <= val <= 90.0, "위도는 -90 ~ 90 사이여야 합니다."
        return latitude

    @validates("longitude")
    def validate_longitude(self, _, longitude: str):
        val = float(longitude)
        assert -180.0 <= val <= 180.0, "경도는 -180 ~ 180 사이여야 합니다."
        return longitude

    @validates("name")
    def validate_name(self, _, name: str):
        assert 1 <= len(name) <= 100, "이름은 1~100자여야 합니다."
        return name

    @validates("serial_id")
    def validate_serial_id(self, _, serial_id: str):
        assert len(serial_id) > 0, "시리얼 ID를 입력해주세요."
        return serial_id
