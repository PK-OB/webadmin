from sqlalchemy.exc import SQLAlchemyError
from .base import Base
from .farm import Farm
from .admin import Admin
from .member import Member
from .gateway import Gateway
from .repellent_data import RepellentData
from .repellent_device import RepellentDevice
from .repellent_sound import RepellentSound
from .species import SpeciesCounts
from ..database import engine
import logging

# INFO, ERROR, WARNING, CRITICAL, DEBUG 중 택 1
logging.basicConfig(level=logging.ERROR)
logger = logging.getLogger(__name__)

__all__ = [
    "Farm",
    "Admin",
    "Member",
    "Gateway",
    "RepellentData",
    "RepellentDevice",
    "RepellentSound",
    "SpeciesCounts"
]

try:
    logger.info("테이블 생성 시작")
    Base.metadata.create_all(bind=engine)
    logger.info("테이블 생성 완료")
except SQLAlchemyError as e:
    print(f"에러가 발생한 테이블: {e}")
