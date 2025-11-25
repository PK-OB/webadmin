from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from .base import Base


class RepellentData(Base):
    __tablename__ = "repellent_data"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    detection_time = Column(DateTime, nullable=False)

    detection_num = Column(Integer, nullable=False, default=0)
    re_detection_minutes = Column(Integer, nullable=True)      # DB는 BIGINT였지만 이식성 위해 Integer 사용
    detection_type = Column(String(50), nullable=True)

    gateway_id = Column(Integer, ForeignKey("gateway.id"), nullable=False, index=True)          # DB는 BIGINT (필요시 BigInteger로)
    repellent_device_id = Column(Integer, ForeignKey("repellent_device.id"), nullable=False, index=True)
    repellent_sound_id = Column(Integer, ForeignKey("repellent_sound.id"), nullable=False, index=True)

    farm_id = Column(Integer, ForeignKey("farm.id"), nullable=True, index=True)
    member_id = Column(Integer, ForeignKey("member.id"), nullable=True, index=True)
    species_id = Column(Integer, ForeignKey("species.id"), nullable=True, index=True)

    latitude = Column(String(255), nullable=True, index=True)
    longitude = Column(String(255), nullable=True)

    is_re_detection = Column(Boolean, nullable=True, default=False)
    repellent_sound_name = Column(String(255), nullable=True)

    created_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, nullable=True)

    # relationship
    gateway          = relationship("Gateway",        back_populates="repellent_data")
    repellent_device = relationship("RepellentDevice",back_populates="repellent_data")
    repellent_sound  = relationship("RepellentSound", back_populates="repellent_data")

    farm    = relationship("Farm",    back_populates="repellent_data")
    member  = relationship("Member",  back_populates="repellent_data")