"use client";

import { useState, useEffect, useRef } from "react";

type Section = { id: string; title: string };
type Question = { id: string; question: string };
type Answer = { intro: string; points: string[] };
type ChatItem =
  | { from: "bot"; text: string; points?: string[] }
  | { from: "user"; text: string };

const OTHER_SECTION: Section = { id: "other", title: "Other / Something else" };
const SUPPORT_EMAIL = "zubair@careermaker.ai"; // TODO: replace with your real support email

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [sections, setSections] = useState<Section[]>([]);
  const [activeSection, setActiveSection] = useState<Section | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [chatLog, setChatLog] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [typedValue, setTypedValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasGreeted = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog, loading]);

  useEffect(() => {
    if (isOpen && !hasGreeted.current) {
      hasGreeted.current = true;
      setChatLog([{ from: "bot", text: "Hii! I'm CM Assistant 👋" }]);
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setChatLog((prev) => [...prev, { from: "bot", text: "How can I help you today?" }]);
      }, 900);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && sections.length === 0) {
      fetch("/api/chat")
        .then((res) => res.json())
        .then((data) => setSections([...data.sections, OTHER_SECTION]));
    }
  }, [isOpen, sections.length]);

  async function handleSectionClick(section: Section) {
    setActiveSection(section);

    // "Other" is a special case — no real questions, just show contact info directly
    if (section.id === "other") {
      setChatLog((prev) => [
        ...prev,
        { from: "user", text: section.title },
        {
          from: "bot",
          text: "Got a question that's not covered here? Just email us and we'll take care of it.",
          points: [`📧 ${SUPPORT_EMAIL}`, "⏱ Our team typically replies within 24 hours"],
        },
      ]);
      setQuestions([]);
      return;
    }

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sectionId: section.id }),
    });
    const data = await res.json();

    setQuestions(data.questions);
  }

  async function handleQuestionClick(q: Question) {
    if (!activeSection) return;
    setChatLog((prev) => [...prev, { from: "user", text: q.question }]);
    setLoading(true);
    const start = Date.now();

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sectionId: activeSection.id, questionId: q.id }),
    });
    const data = await res.json();
    const answer: Answer = data.answer;

    const elapsed = Date.now() - start;
    const minDelay = 700;
    if (elapsed < minDelay) {
      await new Promise((resolve) => setTimeout(resolve, minDelay - elapsed));
    }

    setChatLog((prev) => [
      ...prev,
      { from: "bot", text: answer.intro, points: answer.points },
    ]);
    setLoading(false);
  }

  function goBackToSections() {
    setActiveSection(null);
    setQuestions([]);
  }

  function handleTypedSubmit() {
    if (!typedValue.trim()) return;
    setChatLog((prev) => [
      ...prev,
      { from: "user", text: typedValue },
      {
        from: "bot",
        text: "I'm still button-based for now, but if this isn't covered by the topics below, just email us and we'll take care of it.",
        points: [`📧 ${SUPPORT_EMAIL}`, "⏱ Our team typically replies within 24 hours"],
      },
    ]);
    setTypedValue("");
  }
  return (
    <div className="cm-widget-root">
      {isOpen ? (
        <div className="cm-panel">
          <div className="cm-head">
            <div className="cm-orb" />
            <div>
              <b>CM Assistant</b>
              <span>Typically replies instantly</span>
            </div>
            <button className="cm-close" onClick={() => setIsOpen(false)}>
              ✕
            </button>
          </div>

          <div className="cm-body">
            {chatLog.map((item, i) => (
              <div key={i} className={`cm-msg ${item.from}`}>
                <div>{item.text}</div>
                {"points" in item && item.points && item.points.length > 0 && (
                  <ul className="cm-points">
                    {item.points.map((p, j) => (
                      <li key={j}>{p}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {loading && (
              <div className="cm-typing">
                <i></i>
                <i></i>
                <i></i>
                <i></i>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="cm-foot">
            {!activeSection ? (
              sections.map((s) => (
                <button key={s.id} className="cm-topic-btn" onClick={() => handleSectionClick(s)}>
                  {s.title}
                </button>
              ))
            ) : questions.length > 0 ? (
              <>
                <button className="cm-back-btn" onClick={goBackToSections}>
                  ← Back to topics
                </button>
                {questions.map((q) => (
                  <button key={q.id} className="cm-question-btn" onClick={() => handleQuestionClick(q)}>
                    {q.question}
                  </button>
                ))}
              </>
            ) : (
              <button className="cm-back-btn" onClick={goBackToSections}>
                ← Back to topics
              </button>
            )}
          </div>

          <div className="cm-inputbar">
            <input
              type="text"
              value={typedValue}
              onChange={(e) => setTypedValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleTypedSubmit()}
              placeholder="Choose your question..."
            />
            <button onClick={handleTypedSubmit}>➤</button>
          </div>
        </div>
      ) : (
        <button className="cm-launcher" onClick={() => setIsOpen(true)}>
          💬
        </button>
      )}
      <style jsx>{`
        .cm-widget-root {
          --cm-navy: #1b2a4d;
          --cm-blue-dark: #1440c4;
          --cm-blue: #2f6fed;
          --cm-blue-mid: #6fa2f5;
          --cm-blue-light: #a9c8ff;
          --cm-blue-pale: #eaf2ff;

          position: fixed;
          bottom: 20px;
          right: 20px;
          font-family: "Inter", "Helvetica Neue", Arial, sans-serif;
          z-index: 9999;
        }

        .cm-launcher {
          width: 58px;
          height: 58px;
          border-radius: 50%;
          border: none;
          background: linear-gradient(135deg, var(--cm-blue-dark), var(--cm-blue), var(--cm-blue-mid), var(--cm-blue-light));
          color: #fff;
          font-size: 24px;
          cursor: pointer;
          box-shadow: 0 12px 30px rgba(29, 91, 214, 0.45);
          animation: cmLaunch 2.4s ease infinite;
        }
        @keyframes cmLaunch {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }

        .cm-panel {
          width: 360px;
          height: 600px;
          background: linear-gradient(180deg, var(--cm-blue-pale) 0%, #ffffff 45%);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 24px;
          box-shadow: 0 30px 70px rgba(27, 42, 77, 0.2);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          animation: cmOpen 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @keyframes cmOpen {
          from { opacity: 0; transform: translateY(50px); filter: blur(6px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }

        .cm-head {
          padding: 18px;
          display: flex;
          align-items: center;
          gap: 12px;
          background: linear-gradient(120deg, var(--cm-blue-dark) 0%, var(--cm-blue) 55%, var(--cm-blue-mid) 100%);
          position: relative;
        }
        .cm-head b {
          font-size: 15px;
          color: #fff;
          display: block;
        }
        .cm-head span {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.85);
          display: block;
        }
        .cm-orb {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: conic-gradient(
            from 180deg,
            var(--cm-blue-light),
            var(--cm-blue-mid),
            var(--cm-blue),
            var(--cm-blue-dark),
            var(--cm-blue-light)
          );
          animation: cmSpin 4s linear infinite;
          position: relative;
          flex-shrink: 0;
        }
        .cm-orb::after {
          content: "";
          position: absolute;
          inset: 5px;
          border-radius: 50%;
          background: #fff;
        }
        @keyframes cmSpin {
          to { transform: rotate(360deg); }
        }
        .cm-close {
          margin-left: auto;
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.9);
          cursor: pointer;
          font-size: 16px;
        }

        .cm-body {
          flex: 1;
          min-height: 220px;
          overflow-y: auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          scrollbar-width: thin;
          scrollbar-color: var(--cm-blue-light) transparent;
        }
        .cm-body::-webkit-scrollbar {
          width: 5px;
        }
        .cm-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .cm-body::-webkit-scrollbar-thumb {
          background: var(--cm-blue-light);
          border-radius: 10px;
        }
        .cm-body::-webkit-scrollbar-button {
          display: none;
        }
        .cm-msg {
          max-width: 85%;
          padding: 10px 14px;
          font-size: 13.5px;
          line-height: 1.5;
          border-radius: 16px;
          animation: cmPop 0.4s cubic-bezier(0.2, 1.4, 0.4, 1) both;
        }
        .cm-msg.bot {
          align-self: flex-start;
          background: #fff;
          color: var(--cm-navy);
          box-shadow: 0 4px 14px rgba(27, 42, 77, 0.08);
        }
        .cm-msg.user {
          align-self: flex-end;
          background: linear-gradient(120deg, var(--cm-blue-dark), var(--cm-blue), var(--cm-blue-mid));
          color: #fff;
        }
        .cm-points {
          margin: 10px 0 0 0;
          padding: 0;
          list-style: none;
        }
        .cm-points li {
          position: relative;
          padding-left: 18px;
          margin-bottom: 8px;
          line-height: 1.5;
        }
        .cm-points li:last-child {
          margin-bottom: 0;
        }
        .cm-points li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 7px;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--cm-blue);
        }
        @keyframes cmPop {
          from { opacity: 0; transform: scale(0.7); }
          to { opacity: 1; transform: scale(1); }
        }

        .cm-typing {
          align-self: flex-start;
          background: #fff;
          border-radius: 16px;
          box-shadow: 0 4px 14px rgba(27, 42, 77, 0.08);
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 3px;
          height: 34px;
          width: fit-content;
        }
        .cm-typing i {
          width: 3.5px;
          border-radius: 4px;
          background: var(--cm-blue);
          animation: cmWave 1s ease infinite;
          display: inline-block;
        }
        .cm-typing i:nth-child(1) { height: 10px; }
        .cm-typing i:nth-child(2) { height: 16px; animation-delay: 0.12s; }
        .cm-typing i:nth-child(3) { height: 12px; animation-delay: 0.24s; }
        .cm-typing i:nth-child(4) { height: 18px; animation-delay: 0.36s; }
        @keyframes cmWave {
          0%, 100% { transform: scaleY(0.5); opacity: 0.5; }
          50% { transform: scaleY(1); opacity: 1; }
        }

        .cm-foot {
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 160px;
          overflow-y: auto;
          border-top: 1px solid rgba(47, 111, 237, 0.12);
        }
        .cm-topic-btn {
          text-align: left;
          background: linear-gradient(120deg, var(--cm-blue-dark), var(--cm-blue), var(--cm-blue-mid));
          color: #fff;
          border: none;
          border-radius: 14px;
          padding: 10px 14px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          box-shadow: 0 4px 14px rgba(27, 42, 77, 0.08);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .cm-topic-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(29, 91, 214, 0.35);
        }
        .cm-question-btn {
          text-align: left;
          background: #fff;
          border: none;
          border-radius: 14px;
          padding: 9px 14px;
          cursor: pointer;
          font-size: 13px;
          color: var(--cm-navy);
          box-shadow: 0 4px 14px rgba(27, 42, 77, 0.08);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .cm-question-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(29, 91, 214, 0.2);
        }
        .cm-back-btn {
          text-align: left;
          background: none;
          border: none;
          color: var(--cm-blue-dark);
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          padding: 4px 2px;
        }

        .cm-inputbar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 12px;
          border-top: 1px solid rgba(47, 111, 237, 0.12);
          background: #fff;
        }
        .cm-inputbar input {
          flex: 1;
          border: 1px solid rgba(47, 111, 237, 0.2);
          border-radius: 20px;
          padding: 9px 14px;
          font-size: 13px;
          outline: none;
          background: var(--cm-blue-pale);
          color: var(--cm-navy);
        }
        .cm-inputbar input::placeholder {
          color: #8a9ab5;
        }
        .cm-inputbar button {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: linear-gradient(135deg, var(--cm-blue-dark), var(--cm-blue-mid));
          color: #fff;
          cursor: pointer;
          font-size: 14px;
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}