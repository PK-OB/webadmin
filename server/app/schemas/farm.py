from pydantic import BaseModel
from typing import List, Optional


class FarmResponse(BaseModel):
    farmId: int
    farmName: str
    deviceCount: int
    farmAddress: str