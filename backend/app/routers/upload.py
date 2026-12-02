from typing import Annotated
from fastapi import APIRouter, UploadFile, File
from starlette.concurrency import run_in_threadpool

from app.services.file_parser import parse_file
from app.services.til_generator import generate_til
from app.services.til_storage import save_til
from app.services.til_repository import save_til_to_db


router = APIRouter(
    prefix="/api/files",
    tags=["파일 관리"]
)


@router.post(
    "/upload",
    summary="실습 파일 업로드",
    description="여러 개의 실습 파일을 업로드합니다."
)
async def upload_files(
    files: Annotated[list[UploadFile], File()]
):
    result = []

    # 업로드 파일 파싱 및 정보 저장
    for file in files:
        content = await parse_file(file)

        result.append({
            "filename": file.filename,
            "content_type": file.content_type,
            "size": file.size,
            "content": content
        })

    # 여러 실습 파일의 내용을 하나로 통합
    combined_content = "\n\n".join(
        f"파일명: {item['filename']}\n{item['content']}"
        for item in result
    )

    # AI를 이용한 TIL 생성
    til = await generate_til(combined_content)

    # 생성된 TIL을 Markdown 파일로 저장
    saved_path = save_til(til)

    # TIL 제목 추출
    title = next(
        (
            line.lstrip("#").strip()
            for line in til.splitlines()
            if line.startswith("# ")
        ),
        "오늘의 TIL",
    )

    # PostgreSQL에 TIL 및 업로드 파일 정보 저장
    til_id = await run_in_threadpool(
        save_til_to_db,
        title[:255],
        til,
        result,
    )

    # 프론트엔드에 응답 반환
    return {
        "message": "TIL 생성 및 저장 성공",
        "til_id": til_id,
        "file_count": len(result),
        "saved_path": str(saved_path),
        "til": til,
    }