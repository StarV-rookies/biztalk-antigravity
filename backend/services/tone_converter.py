import os
from dotenv import load_dotenv
from fastapi import HTTPException
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_upstage import ChatUpstage

from backend.prompts.templates import get_system_prompt

load_dotenv()

class ToneConverterService:
    def __init__(self):
        self.api_key = os.getenv("UPSTAGE_API_KEY")
        if not self.api_key:
            # API 키 미설정 시 경고 처리 (서버 기동 시 체크 가능)
            pass

    async def convert(self, text: str, target_audience: str) -> str:
        """
        입력된 원문을 지정된 수신 대상 말투로 변환합니다.
        """
        api_key = os.getenv("UPSTAGE_API_KEY")
        if not api_key:
            raise HTTPException(
                status_code=500,
                detail="UPSTAGE_API_KEY가 환경 변수(.env)에 설정되어 있지 않습니다."
            )

        system_prompt = get_system_prompt(target_audience)

        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt + "\n\n[주의사항]\n- 부연 설명이나 인삿말 덧붙임 없이, 오직 변환된 최종 본문 텍스트만 출력하세요."),
            ("human", "{input_text}")
        ])

        try:
            llm = ChatUpstage(
                model="solar-pro",
                upstage_api_key=api_key,
                temperature=0.3
            )
            parser = StrOutputParser()
            chain = prompt | llm | parser

            result = await chain.ainvoke({"input_text": text})
            return result.strip()

        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"Upstage LLM 변환 처리 중 오류가 발생했습니다: {str(e)}"
            )

tone_converter_service = ToneConverterService()
