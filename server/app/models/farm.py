from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .base import Base

class Farm(Base):
    __tablename__ = "farm"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    address = Column(String(255), nullable=False)
    farm_type = Column(String(50), nullable=False)

    gateway_id = Column(Integer, ForeignKey("gateway.id"), nullable=False, unique=True, index=True)
    member_id  = Column(Integer, ForeignKey("member.id"),  nullable=True,  index=True)

    created_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, nullable=True)

    # Relationships
    gateway = relationship("Gateway", back_populates="farm", uselist=False)

    # Member 쪽에는: farms = relationship("Farm", back_populates="member")
    member  = relationship("Member", back_populates="farms")

    # RepellentDevice 쪽에는: farm = relationship("Farm", back_populates="devices")
    devices = relationship("RepellentDevice", back_populates="farm")
    repellent_data = relationship("RepellentData", back_populates="farm")