# Re:TIL — Frontend

> Record, Review, Relearn.
>
> 오늘의 배움을 기록하고, 내일의 지식으로 연결하다.

## 1. 프론트엔드 소개

Re:TIL의 프론트엔드는 사용자가 여러 실습 파일을 업로드하고, AI가 생성한 TIL을 웹에서 확인하고 다운로드할 수 있도록 구현한 사용자 인터페이스입니다.

React와 Vite를 기반으로 개발하였으며, FastAPI 백엔드와 REST API를 통해 통신합니다.

## 2. 기술 스택

| 구분               | 기술           |
| ------------------ | -------------- |
| Language           | JavaScript     |
| Frontend           | React          |
| Build Tool         | Vite           |
| Runtime            | Node.js        |
| Package Manager    | npm            |
| Styling            | CSS            |
| State Management   | React Hooks    |
| HTTP Communication | Fetch API      |
| Markdown Rendering | react-markdown |
| Markdown Extension | remark-gfm     |
| Linter             | ESLint         |

## 3. 주요 기능

### 다중 파일 업로드

- 여러 실습 파일 동시 선택
- 선택된 파일 개수 및 파일명 출력
- FormData를 활용한 파일 전송
- 파일 미선택 시 사용자 알림
- TIL 생성 성공 후 파일 선택 초기화

### AI 기반 TIL 생성

- FastAPI 백엔드 API 연동
- Gemini AI 기반 통합 TIL 생성
- 비동기 HTTP 요청 및 응답 처리
- 생성 중 로딩 문구 표시
- 버튼 비활성화를 통한 중복 요청 방지
- API 요청 실패 시 예외 처리

### TIL 결과 관리

- 생성된 TIL 웹 화면 출력
- Markdown 문법 렌더링
- 제목, 목록, 표, 코드 블록 출력
- Markdown 파일 다운로드
- 파일 초기화 이후에도 생성 결과 유지

## 4. 프로젝트 구조

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

| 파일           | 역할                             |
| -------------- | -------------------------------- |
| App.jsx        | 메인 화면, 상태 관리 및 API 통신 |
| App.css        | 메인 화면 및 TIL 결과 디자인     |
| index.css      | 전역 스타일 관리                 |
| main.jsx       | React 애플리케이션 진입점        |
| package.json   | 프로젝트 정보 및 의존성 관리     |
| vite.config.js | Vite 개발 환경 설정              |

## 5. React 상태 관리

React의 useState와 useRef를 활용하여 파일 선택 상태, TIL 생성 결과 및 로딩 상태를 관리합니다.

| 상태 변수    | 초기값 | 역할                          |
| ------------ | ------ | ----------------------------- |
| files        | []     | 선택된 파일 목록              |
| til          | ""     | AI가 생성한 TIL 내용          |
| loading      | false  | TIL 생성 진행 여부            |
| fileInputRef | null   | 파일 입력 요소 접근 및 초기화 |

### 주요 함수

| 함수명           | 역할                                  |
| ---------------- | ------------------------------------- |
| handleFileChange | 선택된 파일을 배열로 변환 및 저장     |
| handleUpload     | 파일 전송 및 TIL 생성 결과 처리       |
| handleDownload   | 생성된 TIL을 Markdown 파일로 다운로드 |

## 6. 서비스 동작 과정

```text
사용자 실습 파일 선택
          ↓
useState를 통한 파일 상태 관리
          ↓
TIL 생성 버튼 클릭
          ↓
FormData 생성
          ↓
Fetch API를 통한 POST 요청
          ↓
FastAPI 백엔드
          ↓
파일 파싱 및 Gemini AI 분석
          ↓
Markdown TIL 생성 및 저장
          ↓
React에서 응답 데이터 수신
          ↓
선택된 파일 초기화
          ↓
Markdown 렌더링
          ↓
TIL 확인 및 다운로드
```

## 7. API 연동

### TIL 생성 API

- Method: POST
- Endpoint: `/api/files/upload`
- Content-Type: multipart/form-data
- Request Parameter: files

### 요청 방식

```javascript
const formData = new FormData();

files.forEach((file) => {
  formData.append("files", file);
});

const response = await fetch("http://127.0.0.1:8000/api/files/upload", {
  method: "POST",
  body: formData,
});
```

### 응답 데이터 구조

```json
{
  "message": "TIL 생성 및 저장 성공",
  "file_count": 2,
  "saved_path": "data/til/example.md",
  "til": "# 오늘의 TIL\n..."
}
```

### CORS 설정

React와 FastAPI는 서로 다른 포트에서 실행되므로 백엔드에 CORSMiddleware를 적용하여 프론트엔드의 API 접근을 허용합니다.

| 구분     | 주소                       |
| -------- | -------------------------- |
| Frontend | http://localhost:5173      |
| Backend  | http://127.0.0.1:8000      |
| Swagger  | http://127.0.0.1:8000/docs |

## 8. 실행 방법

### 프론트엔드 실행

```bash
cd frontend
npm install
npm run dev
```

### 백엔드 실행

별도의 터미널에서 실행합니다.

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload
```

백엔드 실행 전 `backend/.env`에 Gemini API Key를 설정해야 합니다.

### 브라우저 접속

```text
http://localhost:5173
```

TIL 생성 기능을 사용하기 위해서는 프론트엔드와 백엔드 서버가 모두 실행되어 있어야 합니다.

## 9. Troubleshooting

### 9-1. Vite 개발 서버 중복 실행

**문제**

동일한 프로젝트의 Vite 개발 서버가 이미 실행 중이어서 새로운 서버를 실행하지 못하는 문제가 발생했습니다.

**해결**

기존 서버의 실행 상태를 확인하고 개발 서버를 재실행하였습니다.

### 9-2. useState is not defined

**문제**

React 화면이 출력되지 않고 브라우저 콘솔에서 ReferenceError가 발생했습니다.

**원인**

useState를 사용하면서 React에서 해당 Hook을 import하지 않았습니다.

**해결**

```javascript
import { useState } from "react";
```

### 9-3. TIL 생성 완료 후 파일 선택 상태 유지

**문제**

TIL 생성에 성공하더라도 기존 파일 목록과 파일 입력창이 초기화되지 않았습니다.

**해결**

useState와 useRef를 함께 사용하여 React 상태와 실제 HTML 입력 요소를 초기화하였습니다.

```javascript
setFiles([]);
fileInputRef.current.value = "";
```

### 9-4. Too many re-renders

**문제**

React에서 무한 렌더링 오류가 발생하여 화면이 정상적으로 출력되지 않았습니다.

**해결**

상태 변경 함수의 실행 위치를 점검하고, 이벤트 처리 함수 내부에서 상태를 변경하도록 수정하였습니다.

### 9-5. TIL 생성 결과 미출력

**문제**

백엔드에서 생성된 TIL 데이터가 정상적으로 반환되었지만 웹 화면에 표시되지 않았습니다.

**원인**

TIL 상태 변수는 선언되어 있었으나 실제 데이터를 출력하는 JSX 코드가 누락되었습니다.

**해결**

조건부 렌더링과 ReactMarkdown을 활용하여 생성 결과를 출력하였습니다.

```jsx
{
  til && (
    <div className="til-result">
      <h2>오늘의 TIL</h2>

      <ReactMarkdown remarkPlugins={[remarkGfm]}>{til}</ReactMarkdown>
    </div>
  );
}
```

## 10. 향후 개선 방향

- [ ] 드래그 앤 드롭 파일 업로드
- [ ] 개별 선택 파일 삭제
- [ ] 파일 형식 및 크기 검증
- [ ] 로딩 애니메이션 적용
- [ ] 다운로드 파일명 날짜 자동 적용
- [ ] API 주소 환경변수 관리
- [ ] 컴포넌트 및 API 통신 로직 분리
- [ ] 반응형 웹 디자인
- [ ] 날짜별 TIL 조회 화면
- [ ] 복습 퀴즈 화면
- [ ] 오답노트 및 학습 통계 화면

## 11. 개발 진행 상황

- [x] React 및 Vite 개발 환경 구축
- [x] 메인 화면 및 CSS 구현
- [x] 다중 파일 선택 기능 구현
- [x] FastAPI 연동
- [x] AI 기반 TIL 생성 연동
- [x] 파일 선택 초기화 구현
- [x] 로딩 상태 및 중복 요청 방지 구현
- [x] Markdown 렌더링 구현
- [x] Markdown 다운로드 기능 구현
- [ ] 프론트엔드 MVP 전체 기능 테스트
- [ ] PostgreSQL 기반 학습 기록 연동
- [ ] AI 복습 퀴즈 서비스 구현

## 12. 개발 기간

- 프론트엔드 개발 시작: 2026.12.02
- 현재 상태: 1차 MVP 구현 및 테스트 단계

---

**Re:TIL — Record, Review, Relearn.**

기록하고, 복습하고, 다시 배우다.
