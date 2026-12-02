# Re:TIL

> Record · Review · Relearn
>
> 오늘의 배움을 기록하고, 내일의 지식으로 연결하다.

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini-4285F4)
![Status](https://img.shields.io/badge/Status-In%20Development-orange)

## 1. 프로젝트 소개

Re:TIL은 개발자의 실습 파일을 기반으로 AI가 TIL(Today I Learned)을 자동 생성하고, 축적된 학습 기록을 복습에 활용할 수 있도록 설계한 학습 지원 서비스입니다.

여러 실습 파일을 한 번에 업로드하면 AI가 학습 주제, 핵심 개념, 실습 코드, 주의사항 및 복습할 내용을 하나의 Markdown 문서로 정리합니다. 생성된 TIL은 PostgreSQL에 저장되며 웹에서 다시 조회하거나 다운로드할 수 있습니다.

향후에는 전날 학습 내용과 누적 학습 기록을 기반으로 개인화된 복습 퀴즈를 제공하여 기록에서 복습으로 이어지는 학습 흐름을 구현할 예정입니다.

- 개발 시작: 2026.11.30
- 개발 현황 기준: 2026.12.02
- 현재 단계: TIL 생성 및 학습 기록 관리 MVP 구현

## 2. 개발 배경 및 목표

개발 학습 과정에서 매일 작성하는 실습 코드와 학습 자료는 많지만, 이를 직접 정리하고 복습하는 데에는 상당한 시간이 필요합니다. 또한 기록을 남기는 것만으로는 학습한 내용을 충분히 기억하기 어렵습니다.

Re:TIL은 다음 문제를 해결하고자 시작한 프로젝트입니다.

| 문제점 | 해결 방향 |
| --- | --- |
| TIL 작성에 소요되는 시간 | 실습 파일 기반 AI 자동 생성 |
| 여러 실습 파일에 분산된 학습 내용 | 다중 파일 통합 및 핵심 개념 정리 |
| 과거 학습 기록 관리의 어려움 | PostgreSQL 기반 기록 관리 |
| 기록 이후 복습 부족 | 학습 기록 기반 AI 퀴즈 제공 (예정) |

## 3. 주요 기능

### 구현 완료

- 다중 실습 파일 업로드 및 내용 파싱
- Gemini API 기반 통합 TIL 생성
- Markdown 파일 저장, 웹 렌더링 및 다운로드
- PostgreSQL 기반 TIL 및 업로드 파일 메타데이터 저장
- 학습 기록 전체 목록 및 상세 조회
- 과거 TIL Markdown 다운로드
- 학습 기록 삭제 및 연관 파일 메타데이터 자동 삭제
- React 상태 기반 메뉴 전환, 로딩 상태 및 삭제 확인 처리

### 개발 예정

- 전날 학습 기록을 우선 활용하고 누적 학습 내용을 일부 반영하는 복습 퀴즈
- 객관식 50%, 서술형 30%, 코드형 20% 문제 구성
- 퀴즈 응시, 채점, AI 피드백 및 오답 기록
- 학습 기록 검색 및 사용자 인증
- 서비스 배포

## 4. 기술 스택

| 구분 | 기술 |
| --- | --- |
| Frontend | React, Vite, JavaScript, CSS |
| Markdown | react-markdown, remark-gfm |
| Backend | Python 3.12, FastAPI, Uvicorn |
| AI | Google Gemini API, google-genai |
| Database | PostgreSQL 17, psycopg 3 |
| Infrastructure | Docker, Docker Compose |
| Package Management | uv, npm |
| Configuration | python-dotenv, 환경 변수 |
| Development | VS Code, Git, GitHub, Swagger UI |

## 5. 시스템 아키텍처

```mermaid
flowchart TD
    U[사용자] --> F[React / Vite]
    F -->|HTTP REST API| B[FastAPI]
    B --> P[파일 파싱 및 내용 통합]
    P --> G[Gemini API]
    G -->|Markdown TIL| B
    B --> S[로컬 Markdown 저장]
    B --> R[TIL Repository]
    R --> D[(PostgreSQL / Docker)]
    B -->|JSON 응답| F
    F --> M[Markdown 렌더링 및 다운로드]
```

### TIL 생성 흐름

1. 사용자가 여러 실습 파일을 선택합니다.
2. React가 `FormData`를 구성하여 FastAPI에 전송합니다.
3. 백엔드가 파일을 파싱하고 학습 내용을 통합합니다.
4. Gemini API가 통합된 내용을 기반으로 Markdown TIL을 생성합니다.
5. 생성 결과를 로컬 Markdown 파일과 PostgreSQL에 저장합니다.
6. 프론트엔드에서 결과를 렌더링하고 다운로드할 수 있도록 제공합니다.

### 학습 기록 관리 흐름

React에서 GET 또는 DELETE 요청을 보내면 FastAPI의 라우터가 Repository를 호출하여 PostgreSQL 데이터를 조회하거나 삭제합니다.

## 6. 프로젝트 구조

주요 구현 파일 기준입니다.

```text
re-til/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   └── database.py
│   │   ├── routers/
│   │   │   ├── upload.py
│   │   │   └── til.py
│   │   ├── services/
│   │   │   ├── file_parser.py
│   │   │   ├── til_generator.py
│   │   │   ├── til_storage.py
│   │   │   └── til_repository.py
│   │   └── main.py
│   ├── data/til/          # 실행 시 생성되는 Markdown 저장 경로
│   ├── .env              # 로컬 설정, Git 제외
│   ├── pyproject.toml
│   └── uv.lock
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── package-lock.json
├── docs/
├── .env                  # Docker DB 설정, Git 제외
├── .gitignore
├── docker-compose.yml
└── README.md
```

## 7. 데이터베이스 설계

### ERD (현재 구현)

```mermaid
erDiagram
    TILS ||--o{ UPLOADED_FILES : contains
    TILS {
        bigint id PK
        varchar title
        text content
        date study_date
        timestamptz created_at
    }
    UPLOADED_FILES {
        bigint id PK
        bigint til_id FK
        varchar filename
        varchar file_type
        bigint file_size
        timestamptz created_at
    }
```

| 테이블 | 역할 |
| --- | --- |
| `tils` | AI가 생성한 학습 기록의 제목, 본문, 학습 날짜 저장 |
| `uploaded_files` | TIL 생성에 사용된 파일의 이름, 유형, 크기 저장 |

하나의 TIL은 여러 업로드 파일과 연결될 수 있습니다. 외래 키에 `ON DELETE CASCADE`를 적용하여 TIL 삭제 시 연관 메타데이터도 함께 삭제되도록 설계했습니다. 업로드 파일의 원본 바이너리는 DB에 저장하지 않습니다.

TIL과 파일 메타데이터 삽입은 하나의 DB 트랜잭션으로 처리합니다.

## 8. API 명세

Base URL: `http://127.0.0.1:8000`

| Method | Endpoint | 설명 |
| --- | --- | --- |
| POST | `/api/files/upload` | 다중 파일 업로드, TIL 생성 및 저장 |
| GET | `/api/tils` | 전체 TIL 목록 조회 |
| GET | `/api/tils/{til_id}` | 특정 TIL 상세 조회 |
| DELETE | `/api/tils/{til_id}` | 특정 TIL 및 연관 메타데이터 삭제 |

### TIL 생성 요청 예시

```bash
curl -X POST http://127.0.0.1:8000/api/files/upload \
  -F "files=@index.html" \
  -F "files=@profile.html"
```

응답 예시 (설명용 데이터):

```json
{
  "message": "TIL 생성 및 저장 성공",
  "til_id": 5,
  "file_count": 2,
  "saved_path": "data/til/2026-12-02_120000.md",
  "til": "# 오늘의 TIL\n\n## 핵심 개념\n..."
}
```

상세 조회 및 삭제 대상이 존재하지 않으면 HTTP 404를 반환합니다.

API 문서: [Swagger UI](http://127.0.0.1:8000/docs)

## 9. 실행 방법

### 사전 요구 사항

Python 3.12, uv, Node.js(Vite 호환 버전), npm, Docker Compose, Gemini API Key가 필요합니다.

### 1) 저장소 준비

저장소를 GitHub에서 복제하거나 기존 `re-til` 프로젝트 폴더로 이동합니다. 아래 명령은 프로젝트 최상위 폴더를 기준으로 합니다.

### 2) 환경 변수 설정

최상위 `.env`:

```dotenv
POSTGRES_PASSWORD=your_database_password
```

`backend/.env`:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
DB_HOST=127.0.0.1
DB_PORT=5434
DB_NAME=retil
DB_USER=retil_user
DB_PASSWORD=your_database_password
```

두 DB 비밀번호는 동일하게 설정합니다. 실제 비밀번호 및 API Key는 Git에 커밋하지 않습니다.

### 3) PostgreSQL 실행

```bash
docker compose up -d
docker compose ps
```

호스트 포트 `5434`를 컨테이너 내부 포트 `5432`에 연결합니다.

새 DB를 사용하는 경우 최초 한 번 테이블을 생성해야 합니다. 현재 자동 마이그레이션은 구현하지 않았습니다.

```bash
docker compose exec postgres psql -U retil_user -d retil
```

```sql
CREATE TABLE IF NOT EXISTS tils (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    study_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS uploaded_files (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    til_id BIGINT NOT NULL REFERENCES tils(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    file_type VARCHAR(100),
    file_size BIGINT NOT NULL CHECK (file_size >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_uploaded_files_til_id
ON uploaded_files(til_id);
```

`\q`로 psql을 종료합니다.

### 4) 백엔드 실행

```bash
cd backend
uv sync
uv run python -m app.core.database
uv run uvicorn app.main:app --reload
```

- Backend: http://127.0.0.1:8000
- Swagger: http://127.0.0.1:8000/docs

### 5) 프론트엔드 실행

새 터미널에서 프로젝트 최상위 폴더를 기준으로 실행합니다.

```bash
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:5173
- 현재 CORS 허용 Origin: `http://localhost:5173`

## 10. 트러블슈팅

| 문제 | 원인 및 해결 |
| --- | --- |
| FastAPI 422 오류 | 파일 경로 문자열 대신 실제 파일을 multipart/form-data로 전송하여 해결 |
| Gemini API 404 | 사용 가능한 모델로 변경하여 해결 |
| Gemini API 503 | 모델 수요 과다 오류 발생. 다른 모델을 사용해 생성 성공 확인. 자동 재시도는 향후 개선 |
| React 빈 화면 | `useState` import 누락을 브라우저 콘솔에서 확인하고 수정 |
| React 과도한 렌더링 | 상태 업데이트 호출 위치 및 이벤트 처리 방식 수정 |
| PostgreSQL connection/cursor closed | SQL 실행 코드의 들여쓰기를 수정하여 연결과 커서의 유효 범위 내에서 실행 |
| 화면 전환 중 파일 입력 참조 오류 가능성 | `fileInputRef.current` 존재 여부를 확인하도록 방어 코드 추가 |

## 11. 테스트 현황

2026.12.02 개발 중 수동 테스트 기준입니다.

- [x] 단일 및 다중 파일 업로드
- [x] AI TIL 생성 및 Markdown 출력
- [x] PostgreSQL 연결 및 TIL 저장
- [x] TIL과 파일 메타데이터 연관 관계 확인
- [x] 전체 목록 및 상세 조회 API
- [x] 존재하지 않는 TIL 조회 시 404 응답
- [x] 프론트엔드 메뉴 전환 및 학습 기록 조회
- [x] 과거 TIL 다운로드
- [x] 삭제 취소 및 삭제 후 목록 갱신
- [x] PostgreSQL 삭제 확인
- [ ] 자동화 테스트 구축

## 12. 향후 개발 로드맵

| 단계 | 개발 내용 | 상태 |
| --- | --- | --- |
| Phase 1 | AI TIL 생성 백엔드 | 완료 |
| Phase 2 | React 기반 TIL 생성 화면 | 완료 |
| Phase 3 | PostgreSQL 및 학습 기록 관리 | 완료 (기본 기능) |
| Phase 4 | AI 복습 퀴즈 생성 엔진 | 예정 |
| Phase 5 | 퀴즈 응시, 채점 및 오답 관리 | 예정 |
| Phase 6 | 사용자 인증, 서비스 안정화 및 배포 | 예정 |

### AI 복습 퀴즈 기획

전날 학습 내용을 우선 반영하고 누적 학습 기록을 일부 활용합니다. 총 10문제를 출제하는 경우 다음과 같이 구성할 계획입니다.

| 유형 | 비율 | 문항 수 |
| --- | ---: | ---: |
| 객관식 | 50% | 5 |
| 서술형 | 30% | 3 |
| 코드형 | 20% | 2 |

퀴즈 테이블 설계, 문제 생성 API, 응시 화면, 채점 및 피드백 기능을 순차적으로 구현할 예정입니다.

## 13. 개선 과제 및 보안 고려사항

- DB 삭제와 로컬 Markdown 파일 삭제 동기화 (현재 DB 삭제 후 로컬 파일은 남음)
- 로컬 파일 저장과 DB 저장 사이의 실패 처리 개선
- Gemini API 재시도, 백오프 및 오류 처리
- 파일 형식 및 크기 검증, 민감정보 필터링
- 학습 기록 검색, 중복 코드 리팩토링 및 화면 전환 시 파일 상태 관리
- DB 스키마 자동 마이그레이션 및 자동화 테스트
- 환경별 API URL 및 CORS 설정 분리
- 사용자 인증 및 데이터 접근 권한 관리
- 로컬 개발용 DB 포트 접근 제한

현재 프로젝트는 개인 로컬 개발용 MVP이며, 인증 및 접근 제어를 구현하기 전에는 외부에 공개 배포하지 않는 것을 전제로 합니다. 업로드한 실습 내용은 TIL 생성을 위해 Gemini API에 전달되므로 비밀번호, API Key 및 개인정보가 포함된 파일은 업로드하지 않아야 합니다.

---

**Re:TIL — Record. Review. Relearn.**
