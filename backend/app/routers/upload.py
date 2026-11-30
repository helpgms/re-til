from typing import Annotated
from fastapi import APIRouter, UploadFile, File
from app.services.file_parser import parse_file
from app.services.til_generator import generate_til
from app.services.til_storage import save_til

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

    return {
        "message": "TIL 생성 및 저장 성공",
        "file_count": len(files),
        "saved_path": saved_path,
        "til": til
    }