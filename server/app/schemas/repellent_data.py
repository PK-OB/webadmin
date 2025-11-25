from pydantic import BaseModel
from typing import List
from datetime import datetime


class RepellentDataRequest(BaseModel):
    gatewayId: str
    nodeId: str
    message: str
    soundType: str
    soundLevel: int
    timestamp: datetime
    detectionType: str
    detectedCount: int


class MainPageDataResponse(BaseModel):
    dayByDetectionList: List[RepellentDataRequest]
    reDetectionTimeAvg: int
    repellentSoundName: str


class ReDetectionMinutesAndRepellentSoundResponse(BaseModel):
    detectionTime: datetime
    reDetectionMinutes: int
    repellentSound: str


class DetectionListResponse(BaseModel):
    detectedAt: datetime
    detectionType: str
    count: int


class RepellentDeviceDetectionSummary(BaseModel):
    repellentDeviceName: str
    detectionType: str
    detectionNumSum: int
