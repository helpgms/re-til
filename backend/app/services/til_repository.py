from app.core.database import get_connection
from psycopg.rows import dict_row

def save_til_to_db(title, content, files):
    sql = """
        INSERT INTO tils (title, content)
        VALUES (%s, %s)
        RETURNING id;
    """

    file_sql = """
    INSERT INTO uploaded_files
        (til_id, filename, file_type, file_size)
    VALUES (%s, %s, %s, %s);
    """

    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (title, content))
            til_id = cur.fetchone()[0]

            for file in files:
                cur.execute(
                    file_sql,
                    (
                        til_id,
                        file["filename"],
                        file["content_type"],
                        file["size"],
                    ),
                )

    return til_id

def get_all_tils():
    sql = """
        SELECT id, title, study_date, created_at
        FROM tils
        ORDER BY study_date DESC, id DESC;
    """

    with get_connection() as conn:
        with conn.cursor(row_factory=dict_row) as cur:
            cur.execute(sql)
            result = cur.fetchall()

    return result

def get_til_by_id(til_id):
    sql = """
        SELECT id, title, content, study_date, created_at
        FROM tils
        WHERE id = %s;
    """

    with get_connection() as conn:
        with conn.cursor(row_factory=dict_row) as cur:
            cur.execute(sql, (til_id,))
            result = cur.fetchone()

    return result

def delete_til(til_id):
    sql = """
        DELETE FROM tils
        WHERE id = %s
        RETURNING id;
    """

    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (til_id,))
            result = cur.fetchone()

    return result is not None

if __name__ == "__main__":
    test_files = [
        {
            "filename": "index.html",
            "content_type": "text/html",
            "size": 1024,
        },
        {
            "filename": "profile.html",
            "content_type": "text/html",
            "size": 2048,
        },
    ]

    til_id = save_til_to_db(
        "HTML 학습 테스트",
        "# 오늘의 TIL\nHTML 기초 학습",
        test_files,
    )

    print(f"TIL 및 파일 정보 저장 성공! ID: {til_id}")