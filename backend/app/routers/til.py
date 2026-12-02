from fastapi import APIRouter, HTTPException

from app.services.til_repository import (
    get_all_tils,
    get_til_by_id,
    delete_til
)


router = APIRouter(
    prefix="/api/tils",
    tags=["학습 기록"]
)


# 전체 TIL 목록 조회
@router.get("", summary="전체 TIL 목록 조회")
def read_tils():
    return get_all_tils()


# 특정 TIL 상세 조회
@router.get("/{til_id}", summary="TIL 상세 조회")
def read_til(til_id: int):
    til = get_til_by_id(til_id)

    if til is None:
        raise HTTPException(
            status_code=404,
            detail="해당 TIL을 찾을 수 없습니다."
        )

    return til

@router.delete("/{til_id}", summary="TIL 삭제")
def remove_til(til_id: int):
    deleted = delete_til(til_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="해당 TIL을 찾을 수 없습니다."
        )

    return {
        "message": "TIL 삭제 성공",
        "til_id": til_id
    }