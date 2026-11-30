from pathlib import Path
from datetime import datetime


def save_til(content: str) -> str:
    save_dir = Path("data/til")
    save_dir.mkdir(parents=True, exist_ok=True)

    now = datetime.now().strftime("%Y-%m-%d_%H%M%S")
    file_path = save_dir / f"{now}_TIL.md"

    file_path.write_text(content, encoding="utf-8")

    return str(file_path)