from sqlalchemy import Column, String, Boolean, DateTime, Integer
from sqlalchemy.orm import relationship
from .base import Base


class Gateway(Base):
    __tablename__ = "gateway"

    id = Column(Integer, primary_key=True, index=True)
    is_activated = Column(Boolean, default=False, nullable=True)
    ipv4 = Column(String(15), nullable=True)
    serial_id = Column(String(255), unique=True, nullable=True)
    created_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, nullable=True)

    # relationship 설정
    farm = relationship("Farm", back_populates="gateway", uselist=False)
    repellent_data = relationship("RepellentData", back_populates="gateway")
