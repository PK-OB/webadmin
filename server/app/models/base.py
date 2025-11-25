from sqlalchemy import MetaData, Column, DateTime, func, event
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.engine import Engine
import logging

# SQL쿼리 로깅 설정
logging.basicConfig()
logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)


# 이벤트리스너(쿼리 로깅할 때 기록)
@event.listens_for(Engine, "before_cursor_execute")
def log_query(conn, cursor, statement, parameters, context, executemany):
    logging.info("Running query: %s, Parameters: %s", statement, parameters)


# MetaData 생성. MetaData: 스키마 정보(테이블, 컬럼, 인덱스)
metadata = MetaData()


# created_at: 생성시간, updated_at: 수정시간
class Base:
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(
        DateTime, default=func.now(), onupdate=func.now()
    )  # 자동 업데이트
    __name__: str


# declarative_base에 메타데이터 전달
Base = declarative_base(metadata=metadata, cls=Base)
