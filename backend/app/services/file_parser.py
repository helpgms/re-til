from fastapi import UploadFile
from pathlib import Path
import nbformat


async def parse_file(file: UploadFile) -> str:
    extension = Path(file.filename).suffix.lower()
    content = await file.read()

    # Jupyter Notebook 파일 처리
    if extension == ".ipynb":
        notebook = nbformat.reads(
            content.decode("utf-8"),
            as_version=4
        )

        return "\n\n".join(
            cell.source
            for cell in notebook.cells
            if cell.cell_type in ["code", "markdown"]
        )

    # 일반 텍스트 기반 실습 파일 처리
    return content.decode("utf-8")