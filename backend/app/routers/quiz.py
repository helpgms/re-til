from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException
from starlette.concurrency import run_in_threadpool

from app.services.quiz_repository import (
    get_recent_tils,
    get_cumulative_tils,
    save_quiz_to_db,
    get_all_quizzes,
    get_quiz_by_id,
    delete_quiz,
    create_quiz_attempt
)

from app.services.quiz_generator import generate_quiz


router = APIRouter(
    prefix="/api/quizzes",
    tags=["복습 퀴즈"]
)


@router.post("/generate", summary="AI 복습 퀴즈 생성")
async def create_quiz():

    # 1. 한국 시간 기준 전날 날짜 계산
    today = datetime.now(
        timezone(timedelta(hours=9))
    ).date()

    yesterday = today - timedelta(days=1)

    # 2. 학습 기록 조회
    recent_tils = await run_in_threadpool(
        get_recent_tils, yesterday
    )

    cumulative_tils = await run_in_threadpool(
        get_cumulative_tils, yesterday
    )

    # 3. 학습 기록 존재 여부 확인
    if not recent_tils and not cumulative_tils:
        raise HTTPException(
            status_code=400,
            detail="출제할 학습 기록이 없습니다."
        )

    # 4. AI 퀴즈 생성
    try:
        quiz = await generate_quiz(
            recent_tils,
            cumulative_tils
        )

    except ValueError:
        raise HTTPException(
            status_code=502,
            detail="생성된 퀴즈가 출제 규칙에 맞지 않습니다."
        )

    # 5. 데이터베이스 저장
    quiz_id = await run_in_threadpool(
        save_quiz_to_db,
        quiz,
        yesterday,
        recent_tils,
        cumulative_tils
    )

    # 6. 결과 반환
    return {
        "message": "복습 퀴즈 생성 성공",
        "quiz_id": quiz_id,
        "title": quiz["title"],
        "quiz_date": yesterday,
        "total_questions": len(quiz["questions"])
    }

@router.get("", summary="전체 퀴즈 목록 조회")
def read_quizzes():

    return get_all_quizzes()


@router.get("/{quiz_id}", summary="퀴즈 상세 조회")
def read_quiz(quiz_id: int):

    quiz = get_quiz_by_id(quiz_id)

    if quiz is None:
        raise HTTPException(
            status_code=404,
            detail="해당 퀴즈를 찾을 수 없습니다."
        )

    return quiz

@router.delete("/{quiz_id}", summary="퀴즈 삭제")
def remove_quiz(quiz_id: int):

    deleted = delete_quiz(quiz_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="해당 퀴즈를 찾을 수 없습니다."
        )

    return {
        "message": "퀴즈 삭제 성공",
        "quiz_id": quiz_id
    }

@router.post(
    "/{quiz_id}/attempts",
    summary="퀴즈 응시 시작",
    status_code=201
)
def start_quiz_attempt(quiz_id: int):

    attempt = create_quiz_attempt(quiz_id)

    if attempt is None:
        raise HTTPException(
            status_code=404,
            detail="해당 퀴즈를 찾을 수 없습니다."
        )

    return {
        "message": "퀴즈 응시 시작",
        "attempt": attempt
    }