from sqlalchemy import Column, Integer
from .base import Base

class SpeciesCounts(Base):
    __tablename__ = "species"

    id = Column(Integer, primary_key=True, autoincrement=True)

    bulbul              = Column(Integer, nullable=True)
    crow                = Column(Integer, nullable=True)
    sparrow             = Column(Integer, nullable=True)
    jay                 = Column(Integer, nullable=True)
    magpie              = Column(Integer, nullable=True)
    pigeon              = Column(Integer, nullable=True)
    sandpiper           = Column(Integer, nullable=True)
    gull                = Column(Integer, nullable=True)
    coot                = Column(Integer, nullable=True)
    aythya_americana    = Column(Integer, nullable=True)
    cormorant           = Column(Integer, nullable=True)
    easter_great_egret  = Column(Integer, nullable=True)
    grey_heron          = Column(Integer, nullable=True)
    common_sandpiper    = Column(Integer, nullable=True)
    water_deer          = Column(Integer, nullable=True)
    raccoon             = Column(Integer, nullable=True)
    roe_deer            = Column(Integer, nullable=True)
    squirrel            = Column(Integer, nullable=True)
    wild_boar           = Column(Integer, nullable=True)
    asiatic_black_bear  = Column(Integer, nullable=True)
    weasel              = Column(Integer, nullable=True)
    siberian_chipmunk   = Column(Integer, nullable=True)
    hare                = Column(Integer, nullable=True)
    azure_winged_magpie = Column(Integer, nullable=True)