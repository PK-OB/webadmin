from pydantic import BaseModel


class SerialIdCheckResponse(BaseModel):
    isSerialIdExists: bool
