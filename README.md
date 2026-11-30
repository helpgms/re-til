# Re:TIL — AI 기반 학습 기록 및 복습 서비스

> 오늘의 배움을 기록하고, 내일의 지식으로 연결하다.

## 1. 프로젝트 소개

Re:TIL은 여러 개의 실습 파일을 업로드하면 AI가 학습 내용을 분석하여 하나의 TIL(Today I Learned)을 자동으로 생성하는 서비스입니다.

생성된 TIL을 기반으로 학습 내용을 누적하고, 매일 아침 복습 퀴즈를 제공하여 지속적인 학습과 장기적인 지식 습득을 돕는 것을 목표로 합니다.

## 2. 개발 배경

개발 공부를 하면서 매일 여러 실습 파일이 생성되지만, 이를 직접 정리하는 과정에서 많은 시간과 노력이 필요했습니다.

또한 학습 내용을 기록하더라도 꾸준히 복습하지 않으면 이전에 배웠던 개념을 잊거나 동일한 오류를 반복하는 문제가 있었습니다.

이러한 문제를 해결하기 위해 AI 기반 TIL 자동 생성과 누적 학습 데이터 기반 복습 서비스를 기획하였습니다.

## 3. 주요 기능

### 구현 완료

- 다중 실습 파일 업로드
- 실습 파일 내용 추출 및 파싱
- Gemini API 기반 학습 내용 분석
- 여러 실습 파일의 학습 내용 통합
- Markdown 형식의 TIL 자동 생성
- 날짜 및 시간 기반 TIL 파일 자동 저장

### 개발 예정

- 웹 기반 파일 업로드 및 TIL 생성
- 파일 드래그 앤 드롭
- PostgreSQL 기반 학습 데이터 관리
- 날짜별 TIL 조회 및 다운로드
- 전날 학습 내용을 우선으로 하는 복습 퀴즈
- 누적 학습 데이터 기반 문제 출제
- AI 자동 채점 및 해설
- 오답노트 및 취약 개념 분석
- 아침 복습 자동화

## 4. 복습 퀴즈 설계

전날 학습한 내용을 우선적으로 출제하고, 이전에 누적된 학습 내용을 함께 활용하여 반복 학습을 유도합니다.

| 문제 유형 | 출제 비율 | 10문제 기준 |
| --------- | --------: | ----------: |
| 객관식    |       50% |       5문제 |
| 서술형    |       30% |       3문제 |
| 코드형    |       20% |       2문제 |

## 5. 기술 스택

| 구분            | 기술                       |
| --------------- | -------------------------- |
| Language        | Python 3.12                |
| Backend         | FastAPI                    |
| AI              | Gemini 3.5 Flash-Lite      |
| Package Manager | uv                         |
| API Server      | Uvicorn                    |
| File Parsing    | nbformat, python-multipart |
| Environment     | python-dotenv              |
| Storage         | Markdown                   |
| Version Control | Git, GitHub                |
| Frontend (예정) | React, Vite                |
| Database (예정) | PostgreSQL                 |

## 6. 서비스 동작 과정

1. 사용자가 여러 개의 실습 파일을 업로드합니다.
2. 파일 파싱 서비스를 통해 각 파일의 내용을 추출합니다.
3. 추출된 내용을 하나의 문자열로 통합합니다.
4. Gemini API를 통해 학습 내용을 분석합니다.
5. 중복 개념을 정리하여 하나의 TIL을 생성합니다.
6. 생성된 TIL을 Markdown 파일로 저장합니다.

## 7. 프로젝트 구조

```
re-til/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── models/
│   │   ├── routers/
│   │   │   └── upload.py
│   │   ├── schemas/
│   │   ├── services/
│   │   │   ├── file_parser.py
│   │   │   ├── til_generator.py
│   │   │   └── til_storage.py
│   │   └── main.py
│   ├── data/
│   │   └── til/
│   ├── tests/
│   ├── .env
│   ├── .python-version
│   ├── pyproject.toml
│   └── uv.lock
├── frontend/
├── docs/
├── .gitignore
└── README.md
```

※ `.env` 및 생성된 TIL 데이터는 Git 추적 대상에서 제외합니다.

## 8. 실행 방법

### 개발 환경 설정

Python 3.12 및 uv가 설치된 환경에서 실행합니다.

```bash
cd backend
uv sync
```

### 환경변수 설정

`backend/.env` 파일을 생성하고 Gemini API Key를 설정합니다.

```env
GEMINI_API_KEY=YOUR_API_KEY
```

### 백엔드 서버 실행

```bash
uv run uvicorn app.main:app --reload
```

### API 문서

- Swagger UI: http://127.0.0.1:8000/docs
- API Server: http://127.0.0.1:8000

### 파일 업로드 및 TIL 생성 테스트

```bash
curl -X POST "http://127.0.0.1:8000/api/files/upload" \
  -F "files=@example.py" \
  -F "files=@index.html"
```

생성된 TIL은 `backend/data/til/` 경로에 저장됩니다.

## 9. Troubleshooting

| 오류                     | 발생 원인                                | 해결 방법                                |
| ------------------------ | ---------------------------------------- | ---------------------------------------- |
| ModuleNotFoundError      | 잘못된 작업 디렉터리에서 모듈 실행       | backend 디렉터리에서 실행                |
| 422 Unprocessable Entity | 파일 대신 파일 경로 문자열 전달          | curl의 `@` 문법을 이용한 실제 파일 전송  |
| 404 NOT_FOUND            | 기존 Gemini 모델의 신규 사용자 접근 제한 | 사용 가능한 모델로 변경                  |
| 503 UNAVAILABLE          | Gemini 모델의 서버 과부하                | 모델 목록 조회 후 Flash-Lite 모델로 변경 |

### 향후 개선 방향

- 외부 API 호출 실패 시 자동 재시도
- Exponential Backoff 적용
- 대체 AI 모델 호출 기능
- 개인정보 및 민감정보 필터링
- 다양한 파일 형식에 대한 테스트
- 예외 처리 및 사용자 오류 메시지 개선

## 10. 개발 로드맵

- [x] 프로젝트 구조 및 개발 환경 구축
- [x] FastAPI 백엔드 구축
- [x] 다중 파일 업로드 및 파싱
- [x] Gemini API 연동
- [x] AI 기반 통합 TIL 생성
- [x] Markdown 파일 자동 저장
- [ ] React 프론트엔드 구현
- [ ] PostgreSQL 연동
- [ ] 누적 학습 데이터 관리
- [ ] AI 복습 퀴즈 생성
- [ ] 자동 채점 및 오답노트
- [ ] 아침 복습 자동화
- [ ] 서비스 배포

## 11. 개발 기간

- 2026.11.30 ~ 진행 중

---

**Re:TIL — Record, Review, Relearn.**

기록하고, 복습하고, 다시 배우다.
