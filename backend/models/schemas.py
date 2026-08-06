from pydantic import BaseModel, Field, field_validator
from typing import Literal

ALLOWED_AUDIENCES = {"boss", "colleague", "client", "team"}

class ConvertRequest(BaseModel):
    text: str = Field(..., min_length=1, description="변환할 원문 텍스트")
    target_audience: Literal["boss", "colleague", "client", "team"] = Field(
        ..., 
        description="수신 대상 코드 (boss, colleague, client, team)"
    )

    @field_validator("text")
    @classmethod
    def validate_text(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError("text 필드는 공백일 수 없습니다.")
        return stripped


class ConvertResponse(BaseModel):
    converted_text: str = Field(..., description="변환된 텍스트")
    target_audience: str = Field(..., description="수신 대상 코드")
    original_text: str = Field(..., description="원문 텍스트")
