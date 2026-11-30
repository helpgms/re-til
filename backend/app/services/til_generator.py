import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


async def generate_til(content: str) -> str:

    prompt = f"""
    너는 개발자의 학습을 돕는 AI 학습 도우미야.

    아래 실습 내용을 분석하여 하나의 TIL을 작성해 줘.

    작성 조건:
    - 한국어로 작성
    - Markdown 형식으로 작성
    - 중복되는 학습 내용은 통합
    - 주요 개념과 코드의 작동 원리 설명
    - 실습 코드 예시 포함
    - 확인되지 않은 오류나 학습 내용은 지어내지 않기

    작성 구조:
    # 오늘의 TIL
    ## 1. 학습 주제
    ## 2. 핵심 개념
    ## 3. 실습 코드 및 설명
    ## 4. 주의할 점
    ## 5. 복습할 내용

    실습 내용:
    {content}
    """

    response = await client.aio.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    return response.text