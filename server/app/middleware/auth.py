from typing import Union
from datetime import datetime, timedelta
import jwt
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials


class AuthHandler:
    security = HTTPBearer()

    def __init__(
        self,
        secret: str,
        algorithm: str,
        access_expires: timedelta = timedelta(days=1),
        refresh_expires: timedelta = timedelta(
            days=14
        ),  ## refresh_token은 다시 구현해야 함(적용x)
    ):
        self.secret = secret
        self.algorithm = algorithm
        self.access_expires = access_expires
        self.refresh_expires = refresh_expires

    def encode_token(self, sub: Union[int, str], expires: timedelta):
        payload = {
            "exp": datetime.utcnow() + expires,  # 토큰 만료 시간
            "iat": datetime.utcnow(),  # 토큰 발급 시간
            "nbf": datetime.utcnow(),  # 토큰 유효 시작시간
            "sub": sub,
        }
        return jwt.encode(payload, self.secret, algorithm=self.algorithm)

    def decode_token(self, token: HTTPAuthorizationCredentials = Depends(security)):
        try:
            payload = jwt.decode(
                token.credentials, self.secret, algorithms=[self.algorithm]
            )
            return payload["sub"]
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="jwt expired")
        except jwt.InvalidTokenError:
            raise HTTPException(status_code=401, detail="Invalid token")
        except jwt.DecodeError:
            raise HTTPException(status_code=401, detail="Token could not be decoded")

    def decode_refresh_token(
        self, token: HTTPAuthorizationCredentials = Depends(security)
    ):
        try:
            payload = jwt.decode(
                token.credentials, self.secret, algorithms=[self.algorithm]
            )
            if ".refresh" not in payload["sub"]:
                raise HTTPException(status_code=401, detail="Invalid refresh token")
            user_id = payload["sub"].split(".")[0]
            return int(user_id)

        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Refresh token has expired")
        except jwt.InvalidTokenError:
            raise HTTPException(status_code=401, detail="Invalid refresh token")
        except jwt.DecodeError:
            raise HTTPException(
                status_code=401, detail="Refresh token could not be decoded"
            )

    def create_access_token(self, user_obj):
        sub = user_obj.id
        return self.encode_token(sub, self.access_expires)

    def create_refresh_token(self, user_obj):
        sub = f"{user_obj.id}.refresh"
        return self.encode_token(sub, self.refresh_expires)
