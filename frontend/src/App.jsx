import { useState, useRef } from "react";
import "./App.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function App() {
  const [files, setFiles] = useState([]);
  const [til, setTil] = useState("");
  const [loading, setLoading] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [generatedQuiz, setGeneratedQuiz] = useState(null);
  const [quizList, setQuizList] = useState([]);
  const [quizListLoading, setQuizListLoading] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [quizDetailLoading, setQuizDetailLoading] = useState(false);
  const [quizAttempt, setQuizAttempt] = useState(null);
  const [answers, setAnswers] = useState({});
  const [attemptLoading, setAttemptLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("create");

  // 학습 기록 상태 관리
  const [tilList, setTilList] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // 상세 조회 상태 관리
  const [selectedTil, setSelectedTil] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    setFiles(Array.from(event.target.files));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      alert("파일을 선택해 주세요.");
      return;
    }

    setLoading(true);

    const formData = new FormData();

    files.forEach((file) => {
      formData.append("files", file);
    });

    try {
      const response = await fetch("http://127.0.0.1:8000/api/files/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("TIL 생성 실패");
      }

      const data = await response.json();

      setTil(data.til);

      // 파일 초기화 (추가)
      setFiles([]);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      console.log(data);
      alert("TIL 생성 완료!");
    } catch (error) {
      console.error(error);
      alert("TIL 생성 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([til], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "오늘의_TIL.md";
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleHistoryDownload = () => {
    if (!selectedTil) return;

    const blob = new Blob([selectedTil.content], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `TIL_${selectedTil.study_date}_${selectedTil.id}.md`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const fetchTils = async () => {
    setHistoryLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/tils");

      if (!response.ok) {
        throw new Error("학습 기록 조회 실패");
      }

      const data = await response.json();

      setTilList(data);
    } catch (error) {
      console.error(error);
      alert("학습 기록을 불러오지 못했습니다.");
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchTilDetail = async (id) => {
    setDetailLoading(true);
    setSelectedTil(null);

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/tils/${id}`);

      if (!response.ok) {
        throw new Error("TIL 상세 조회 실패");
      }

      const data = await response.json();

      setSelectedTil(data);
    } catch (error) {
      console.error(error);
      alert("TIL을 불러오지 못했습니다.");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("정말 이 학습 기록을 삭제하시겠습니까?");

    if (!confirmed) return;

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/tils/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("TIL 삭제 실패");
      }

      if (selectedTil?.id === id) {
        setSelectedTil(null);
      }

      await fetchTils();

      alert("학습 기록이 삭제되었습니다.");
    } catch (error) {
      console.error(error);
      alert("학습 기록 삭제 중 오류가 발생했습니다.");
    }
  };

  const handleGenerateQuiz = async () => {

    setQuizLoading(true);
    setGeneratedQuiz(null);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/quizzes/generate",
        {
          method: "POST"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "퀴즈 생성 실패"
        );
      }

      setGeneratedQuiz(data);

      await fetchQuizzes();

      console.log(data);

      alert("복습 퀴즈 생성 완료!");

    } catch (error) {

      console.error(error);
      alert(error.message);

    } finally {

      setQuizLoading(false);

    }
  };

  const fetchQuizzes = async () => {

    setQuizListLoading(true);

    try {

      const response = await fetch(
        "http://127.0.0.1:8000/api/quizzes"
      );

      if (!response.ok) {
        throw new Error("퀴즈 목록 조회 실패");
      }

      const data = await response.json();

      setQuizList(data);

    } catch (error) {

      console.error(error);
      alert(error.message);

    } finally {

      setQuizListLoading(false);

    }
  };

  const fetchQuizDetail = async (id) => {

    setQuizDetailLoading(true);
    setSelectedQuiz(null);

    try {

      const response = await fetch(
        `http://127.0.0.1:8000/api/quizzes/${id}`
      );

      if (!response.ok) {
        throw new Error("퀴즈 상세 조회 실패");
      }

      const data = await response.json();

      setSelectedQuiz(data);

    } catch (error) {

      console.error(error);
      alert(error.message);

    } finally {

      setQuizDetailLoading(false);

    }
  };

  const handleDeleteQuiz = async (id) => {

    const confirmed = window.confirm(
      "퀴즈와 관련 응시 기록을 삭제하시겠습니까?"
    );

    if (!confirmed) {
      return;
    }

    try {

      const response = await fetch(
        `http://127.0.0.1:8000/api/quizzes/${id}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        throw new Error("퀴즈 삭제 실패");
      }

      if (selectedQuiz?.id === id) {
        setSelectedQuiz(null);
      }

      if (generatedQuiz?.quiz_id === id) {
        setGeneratedQuiz(null);
      }

      await fetchQuizzes();

      alert("퀴즈 삭제 완료!");

    } catch (error) {

      console.error(error);
      alert(error.message);

    }
  };

  const handleStartQuiz = async (id) => {

    setAttemptLoading(true);

    try {

      const response = await fetch(
        `http://127.0.0.1:8000/api/quizzes/${id}/attempts`,
        {
          method: "POST"
        }
      );

      if (!response.ok) {
        throw new Error("퀴즈 응시 시작 실패");
      }

      const data = await response.json();

      setQuizAttempt(data.attempt);
      setAnswers({});

      console.log(data);

    } catch (error) {

      console.error(error);
      alert(error.message);

    } finally {

      setAttemptLoading(false);

    }
  };

  const handleAnswerChange = (questionId, answer) => {

    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer
    }));

  };

  return (
    <div>
      <h1>Re:TIL</h1>
      <p>오늘의 배움을 기록하고, 내일의 지식으로 연결하다.</p>

      {/* 상단 메뉴 */}
      <nav className="nav-menu">
        <button onClick={() => setActiveTab("create")}>TIL 생성</button>

        <button
          onClick={() => {
            setActiveTab("history");
            fetchTils();
          }}
        >
          학습 기록
        </button>

        <button
          onClick={() => {
            setActiveTab("quiz");
            fetchQuizzes();
          }}
        >
          복습 퀴즈
        </button>
      </nav>

      {/* TIL 생성 화면 */}
      {activeTab === "create" && (
        <>
          <h2>실습 파일 업로드</h2>

          <input
            type="file"
            multiple
            onChange={handleFileChange}
            ref={fileInputRef}
          />

          <h3>선택된 파일: {files.length}개</h3>

          <ul>
            {files.map((file, index) => (
              <li key={index}>{file.name}</li>
            ))}
          </ul>

          <button onClick={handleUpload} disabled={loading}>
            {loading ? "TIL 생성 중..." : "TIL 생성하기"}
          </button>

          {/* TIL 생성 결과 출력 */}
          {til && (
            <div className="til-result">
              <h2>오늘의 TIL</h2>

              <ReactMarkdown remarkPlugins={[remarkGfm]}>{til}</ReactMarkdown>

              <button onClick={handleDownload}>Markdown 다운로드</button>
            </div>
          )}
        </>
      )}

      {/* 학습 기록 화면 */}
      {activeTab === "history" && (
        <div className="history-page">
          <h2>나의 학습 기록</h2>

          {historyLoading ? (
            <p>학습 기록을 불러오는 중...</p>
          ) : tilList.length === 0 ? (
            <p>저장된 학습 기록이 없습니다.</p>
          ) : (
            tilList.map((item) => (
              <div className="history-card" key={item.id}>
                <h3>{item.title}</h3>
                <p>학습 날짜: {item.study_date}</p>
                <p>기록 번호: {item.id}</p>

                <div className="history-actions">
                  <button
                    onClick={() => fetchTilDetail(item.id)}
                    disabled={detailLoading}
                  >
                    상세 보기
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => handleDelete(item.id)}
                    disabled={detailLoading}
                  >
                    삭제
                  </button>
                </div>
              </div>
            ))
          )}
          {detailLoading && <p>상세 기록을 불러오는 중...</p>}

          {selectedTil && (
            <div className="til-result">
              <h2>{selectedTil.title}</h2>

              <p>학습 날짜: {selectedTil.study_date}</p>

              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {selectedTil.content}
              </ReactMarkdown>

              <button onClick={handleHistoryDownload}>Markdown 다운로드</button>

              <button onClick={() => setSelectedTil(null)}>
                상세 보기 닫기
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === "quiz" && (
        <div className="quiz-page">

          <h2>AI 복습 퀴즈</h2>

          <p>
            지난 학습 내용을 기반으로 복습 퀴즈를 생성합니다.
          </p>

          <div className="quiz-ratio">

            <div>
              <strong>객관식</strong>
              <p>5문제</p>
            </div>

            <div>
              <strong>서술형</strong>
              <p>3문제</p>
            </div>

            <div>
              <strong>코드형</strong>
              <p>2문제</p>
            </div>

          </div>

          <button
            onClick={handleGenerateQuiz}
            disabled={quizLoading}
          >
            {quizLoading
              ? "AI가 퀴즈를 생성하고 있습니다..."
              : "AI 복습 퀴즈 생성"}
          </button>

          {generatedQuiz && (
            <div className="quiz-result">

              <h3>퀴즈 생성 완료!</h3>

              <p>제목: {generatedQuiz.title}</p>

              <p>복습 날짜: {generatedQuiz.quiz_date}</p>

              <p>문제 수: {generatedQuiz.total_questions}개</p>

              <p>퀴즈 ID: {generatedQuiz.quiz_id}</p>

            </div>
          )}

          <div className="quiz-history">

            <h2>나의 복습 퀴즈</h2>

            {quizListLoading ? (

              <p>퀴즈 목록을 불러오는 중입니다...</p>

            ) : quizList.length === 0 ? (

              <p>저장된 퀴즈가 없습니다.</p>

            ) : (

              quizList.map((item) => (

                <div className="quiz-card" key={item.id}>

                  <h3>{item.title}</h3>

                  <p>복습 날짜: {item.quiz_date}</p>

                  <p>문제 수: {item.total_questions}개</p>

                  <p>퀴즈 ID: {item.id}</p>

                  <div className="quiz-actions">

                    <button
                      onClick={() => fetchQuizDetail(item.id)}
                      disabled={quizDetailLoading}
                    >
                      문제 보기
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => handleDeleteQuiz(item.id)}
                      disabled={quizDetailLoading}
                    >
                      삭제
                    </button>

                  </div>

                </div>

              ))

            )}

          </div>

          {quizDetailLoading && (
            <p>퀴즈 문제를 불러오는 중입니다...</p>
          )}

          {selectedQuiz && (

            <div className="quiz-detail">

              <h2>{selectedQuiz.title}</h2>

              <p>총 {selectedQuiz.total_questions}문제</p>

              {!quizAttempt && (
                <button
                  onClick={() => handleStartQuiz(selectedQuiz.id)}
                  disabled={attemptLoading}
                >
                  {attemptLoading
                    ? "응시 준비 중..."
                    : "퀴즈 응시 시작"}
                </button>
              )}

              {selectedQuiz.questions.map((question) => (

                <div className="question-card" key={question.id}>

                  <div className="question-header">

                    <span>
                      {question.question_type === "multiple_choice"
                        ? "객관식"
                        : question.question_type === "descriptive"
                          ? "서술형"
                          : "코드형"}
                    </span>

                    <span>{question.points}점</span>

                  </div>

                  <h3>문제 {question.question_number}</h3>

                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {question.question}
                  </ReactMarkdown>

                  {question.code_snippet && (
                    <pre>
                      <code>{question.code_snippet}</code>
                    </pre>
                  )}

                  {question.question_type === "multiple_choice" && (

                    <div className="question-options">

                      {question.options.map((option, index) => (

                        <label className="question-option" key={index}>

                          <input
                            type="radio"
                            name={`question-${question.id}`}
                            value={option}
                            checked={answers[question.id] === option}
                            disabled={!quizAttempt}
                            onChange={() =>
                              handleAnswerChange(question.id, option)
                            }
                          />

                          {index + 1}. {option}

                        </label>

                      ))}
                      {question.question_type === "descriptive" && (

                        <textarea
                          className="descriptive-answer"
                          placeholder="답안을 입력하세요."
                          value={answers[question.id] || ""}
                          disabled={!quizAttempt}
                          onChange={(event) =>
                            handleAnswerChange(
                              question.id,
                              event.target.value
                            )
                          }
                        />

                      )}

                      {question.question_type === "coding" && (

                        <textarea
                          className="coding-answer"
                          placeholder="// 코드를 작성하세요."
                          value={answers[question.id] || ""}
                          disabled={!quizAttempt}
                          onChange={(event) =>
                            handleAnswerChange(
                              question.id,
                              event.target.value
                            )
                          }
                          spellCheck={false}
                        />

                      )}

                      {quizAttempt && (

                        <div className="quiz-progress">

                          <p>
                            응답 완료:
                            {" "}
                            {Object.values(answers).filter(
                              (answer) => answer.trim() !== ""
                            ).length}
                            {" / "}
                            {selectedQuiz.total_questions}문제
                          </p>

                          <progress
                            value={Object.values(answers).filter(
                              (answer) => answer.trim() !== ""
                            ).length}
                            max={selectedQuiz.total_questions}
                          />
                        </div>
                      )}
                    </div>

                  )}

                </div>

              ))}

              <button onClick={() => setSelectedQuiz(null)}>
                문제 닫기
              </button>

            </div>

          )}

        </div>
      )}
    </div>
  );
}

export default App;
