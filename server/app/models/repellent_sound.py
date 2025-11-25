from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import validates, relationship
from .base import Base


class RepellentSound(Base):
    __tablename__ = "repellent_sound"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    sound_name = Column(String(255), nullable=False)
    sound_score = Column(Integer, nullable=True)      # v2: sound_level → sound_score
    created_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, nullable=True)

    repellent_data = relationship("RepellentData", back_populates="repellent_sound")


    @validates("sound_name")
    def validate_sound_name(self, _, sound_name: str) -> str:
        assert 1 <= len(sound_name) <= 255, "소리 이름은 1~255자여야 합니다."
        return sound_name

    @validates("sound_level")
    def validate_sound_score(self, _, score):
        if score is None:
            return score
        # 정수 강제/검증 (필요 시 범위 정책 조정 가능)
        score = int(score)
        assert 0 <= score <= 100, "sound_score는 0~100 사이여야 합니다."
        return score

    def __repr__(self) -> str:
        return f"<RepellentSound id={self.id} name={self.sound_name!r} score={self.sound_score}>"
