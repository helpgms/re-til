import { useState, useRef } from "react";
import "./App.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function App() {
  const [files, setFiles] = useState([]);
  const [til, setTil] = useState("");
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("create");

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

  return (
    <div>
      <h1>Re:TIL</h1>
      <p>오늘의 배움을 기록하고, 내일의 지식으로 연결하다.</p>

      {/* 상단 메뉴 */}
      <nav className="nav-menu">
        <button onClick={() => setActiveTab("create")}>TIL 생성</button>

        <button onClick={() => setActiveTab("history")}>학습 기록</button>

        <button onClick={() => setActiveTab("quiz")}>복습 퀴즈</button>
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
          <p>저장된 TIL을 확인할 수 있습니다.</p>
        </div>
      )}

      {/* 복습 퀴즈 화면 */}
      {activeTab === "quiz" && (
        <div className="quiz-page">
          <h2>AI 복습 퀴즈</h2>
          <p>현재 개발 중인 기능입니다.</p>
        </div>
      )}
    </div>
  );
}

export default App;
