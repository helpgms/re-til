from datetime import date, timedelta
from psycopg.types.json import Jsonb

from psycopg.rows import dict_row
from app.core.database import get_connection


def get_recent_tils(target_date):

    sql = """
        SELECT id, title, content, study_date
        FROM tils
        WHERE study_date = %s
        ORDER BY id DESC;
    """

    with get_connection() as conn:
        with conn.cursor(row_factory=dict_row) as cur:
            cur.execute(sql, (target_date,))
            result = cur.fetchall()

    return result

def get_cumulative_tils(target_date, limit=5):

    sql = """
        SELECT id, title, content, study_date
        FROM tils
        WHERE study_date < %s
        ORDER BY RANDOM()
        LIMIT %s;
    """

    with get_connection() as conn:
        with conn.cursor(row_factory=dict_row) as cur:
            cur.execute(sql, (target_date, limit))
            result = cur.fetchall()

    return result

def save_quiz_to_db(
    quiz, target_date, recent_tils, cumulative_tils
):

    quiz_sql = """
        INSERT INTO quizzes (
            title, quiz_date, total_questions
        )
        VALUES (%s, %s, %s)
        RETURNING id;
    """

    source_sql = """
        INSERT INTO quiz_sources (
            quiz_id, til_id, source_type
        )
        VALUES (%s, %s, %s);
    """

    question_sql = """
        INSERT INTO quiz_questions (
            quiz_id,
            question_number,
            question_type,
            question,
            options,
            correct_answer,
            explanation,
            code_snippet,
            points
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s);
    """

    with get_connection() as conn:
        with conn.cursor() as cur:

            # 1. 퀴즈 기본 정보 저장
            cur.execute(
                quiz_sql,
                (
                    quiz["title"][:255],
                    target_date,
                    len(quiz["questions"])
                )
            )

            quiz_id = cur.fetchone()[0]

            # 2. 전날 학습 출제 근거 저장
            for til in recent_tils:
                cur.execute(
                    source_sql,
                    (quiz_id, til["id"], "recent")
                )

            # 3. 누적 학습 출제 근거 저장
            for til in cumulative_tils:
                cur.execute(
                    source_sql,
                    (quiz_id, til["id"], "cumulative")
                )

            # 4. 퀴즈 문제 저장
            for question in quiz["questions"]:

                options = question.get("options")

                cur.execute(
                    question_sql,
                    (
                        quiz_id,
                        question["question_number"],
                        question["question_type"],
                        question["question"],
                        Jsonb(options) if options is not None else None,
                        question["correct_answer"],
                        question["explanation"],
                        question.get("code_snippet"),
                        question["points"]
                    )
                )

    return quiz_id

def get_all_quizzes():

    sql = """
        SELECT
            id,
            title,
            quiz_date,
            total_questions,
            created_at
        FROM quizzes
        ORDER BY quiz_date DESC, id DESC;
    """

    with get_connection() as conn:
        with conn.cursor(row_factory=dict_row) as cur:
            cur.execute(sql)
            result = cur.fetchall()

    return result

def get_quiz_by_id(quiz_id):

    quiz_sql = """
        SELECT
            id,
            title,
            quiz_date,
            total_questions,
            created_at
        FROM quizzes
        WHERE id = %s;
    """

    question_sql = """
        SELECT
            id,
            question_number,
            question_type,
            question,
            options,
            code_snippet,
            points
        FROM quiz_questions
        WHERE quiz_id = %s
        ORDER BY question_number;
    """

    with get_connection() as conn:
        with conn.cursor(row_factory=dict_row) as cur:

            cur.execute(quiz_sql, (quiz_id,))
            quiz = cur.fetchone()

            if quiz is None:
                return None

            cur.execute(question_sql, (quiz_id,))
            questions = cur.fetchall()

            quiz["questions"] = questions

    return quiz

def delete_quiz(quiz_id):

    sql = """
        DELETE FROM quizzes
        WHERE id = %s
        RETURNING id;
    """

    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (quiz_id,))
            result = cur.fetchone()

    return result is not None

def create_quiz_attempt(quiz_id):

    sql = """
        INSERT INTO quiz_attempts (
            quiz_id,
            status,
            max_score
        )
        SELECT
            q.id,
            'in_progress',
            (
                SELECT SUM(points)
                FROM quiz_questions
                WHERE quiz_id = q.id
            )
        FROM quizzes q
        WHERE q.id = %s
        RETURNING
            id,
            quiz_id,
            status,
            max_score,
            started_at;
    """

    with get_connection() as conn:
        with conn.cursor(row_factory=dict_row) as cur:
            cur.execute(sql, (quiz_id,))
            result = cur.fetchone()

    return result

if __name__ == "__main__":

    yesterday = date.today() - timedelta(days=1)

    recent_tils = get_recent_tils(yesterday)
    cumulative_tils = get_cumulative_tils(yesterday)

    print(f"복습 대상 날짜: {yesterday}")

    print(f"\n전날 학습 기록: {len(recent_tils)}개")

    for til in recent_tils:
        print(til["id"], til["title"], til["study_date"])

    print(f"\n누적 학습 기록: {len(cumulative_tils)}개")

    for til in cumulative_tils:
        print(til["id"], til["title"], til["study_date"])
