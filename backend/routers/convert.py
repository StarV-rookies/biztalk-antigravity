from fastapi import APIRouter, HTTPException, status
from backend.models.schemas import ConvertRequest, ConvertResponse
from backend.services.tone_converter import tone_converter_service

router = APIRouter()

@router.get("/health", summary="서버 상태 점검")
async def health_check():
    """
    서버 정상 구동 여부를 확인하는 Health Check 엔드포인트입니다.
    """
    return {"status": "ok"}

@router.post(
    "/convert",
    response_model=ConvertResponse,
    status_code=status.HTTP_200_OK,
    summary="업무 말투 변환 API"
)
async def convert_tone(request: ConvertRequest):
    """
    원문 텍스트와 수신 대상을 받아 Upstage LLM을 활용해 적절한 업무 말투로 변환합니다.
    """
    converted_text = await tone_converter_service.convert(
        text=request.text,
        target_audience=request.target_audience
    )

    return ConvertResponse(
        converted_text=converted_text,
        target_audience=request.target_audience,
        original_text=request.text
    )
