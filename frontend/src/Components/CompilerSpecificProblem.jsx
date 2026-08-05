import { useState, useRef, useCallback, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Editor from "@monaco-editor/react";
import styles from "./CompilerSpecificProblem.module.css";
import CodeEditor from "../utils/Editor";
import axios from "axios";
import ReactMarkdown from 'react-markdown';
import { useAuth } from "../Context/userContext.jsx";

const api = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
const PROBLEM = {
  id: 1,
  title: "Sum of Two Numbers",
  difficulty: "Easy",
  tags: ["Math", "Basic I/O", "Implementation"],
  acceptance: "87.4%",
  submissions: "1.2M",
  description: `Given two integers <code>a</code> and <code>b</code>, return their sum.`,
  note: "This is a classic warm-up problem to test your I/O setup.",
  constraints: [
    "-10⁹ ≤ a, b ≤ 10⁹",
    "Input consists of exactly two integers on a single line.",
  ],
  examples: [
    { input: "3 5", output: "8", explanation: "3 + 5 = 8" },
    { input: "-1 1", output: "0", explanation: "-1 + 1 = 0" },
    {
      input: "1000000000 1000000000",
      output: "2000000000",
      explanation: "Large numbers still fit in 32-bit signed int... barely.",
    },
  ],
};

// ── Default Code Templates ────────────────────────────────────────────────────
const DEFAULT_CODE = {
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    cout<<"Hello World"<<endl;
    
    return 0;
}`,
  python: `import sys
input = sys.stdin.readline

def solve():
    print("Hello World")

solve()`,
  java: `import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        
        
        System.out.println("Hello World");
    }
}`,
};
const SECTION_META = {
  'Time Complexity':    { icon: '⏱', iconBg: '#E6F1FB', badgeCls: 'badge-blue' },
  'Space Complexity':   { icon: '📦', iconBg: '#EAF3DE', badgeCls: 'badge-green' },
  'Code Quality':       { icon: '✦',  iconBg: '#EEEDFE', badgeCls: 'badge-purple' },
  'Bugs & Issues':      { icon: '🐛', iconBg: '#FAEEDA', badgeCls: 'badge-amber' },
  'Optimizations':      { icon: '⚡', iconBg: '#EAF3DE', badgeCls: 'badge-green' },
  'Edge Cases':         { icon: '⚠',  iconBg: '#FAEEDA', badgeCls: 'badge-amber' },
  'Overall Score':      { icon: '🏆', iconBg: '#EEEDFE', badgeCls: 'badge-purple' },
};

const LANGUAGE_META = {
  cpp: { label: "C++17", monaco: "cpp", icon: "⚙️" },
  python: { label: "Python 3", monaco: "python", icon: "🐍" },
  java: { label: "Java 21", monaco: "java", icon: "☕" },
};

const MONACO_OPTIONS = {
  fontSize: 14,
  fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
  fontLigatures: true,
  minimap: { enabled: true, scale: 1 },
  scrollBeyondLastLine: false,
  smoothScrolling: true,
  cursorBlinking: "phase",
  cursorSmoothCaretAnimation: "on",
  bracketPairColorization: { enabled: true },
  autoClosingBrackets: "always",
  autoClosingQuotes: "always",
  autoIndent: "full",
  formatOnPaste: true,
  suggestOnTriggerCharacters: true,
  quickSuggestions: { other: true, comments: false, strings: false },
  parameterHints: { enabled: true },
  wordBasedSuggestions: "matchingDocuments",
  tabSize: 4,
  insertSpaces: true,
  renderLineHighlight: "all",
  renderWhitespace: "selection",
  guides: { bracketPairs: true, indentation: true },
  padding: { top: 16, bottom: 16 },
  lineNumbers: "on",
  glyphMargin: true,
  folding: true,
  foldingHighlight: true,
  showFoldingControls: "mouseover",
  scrollbar: {
    verticalScrollbarSize: 8,
    horizontalScrollbarSize: 8,
    useShadows: false,
  },
};

// ── AI Review Modal ───────────────────────────────────────────────────────────
function parseReview(raw) {
  // Split into sections by ### headings
  const lines = raw.split('\n');
  const sections = [];
  let current = null;

  for (const line of lines) {
    const headingMatch = line.match(/^###\s+\d+\.\s+(.+)/);
    if (headingMatch) {
      if (current) sections.push(current);
      current = { title: headingMatch[1].trim(), body: '' };
    } else if (current) {
      current.body += line + '\n';
    }
  }
  if (current) sections.push(current);

  // Extract score from "Overall Score" section
  let score = null;
  const scoreSection = sections.find(s => s.title.includes('Overall Score'));
  if (scoreSection) {
    const m = scoreSection.body.match(/(\d+)\s*\/\s*10/);
    if (m) score = parseInt(m[1]);
  }

  return { sections, score };
}

function extractBadge(title, body) {
  if (title.includes('Complexity')) {
    const m = body.match(/\*\*(\$?O\([^)]+\)\$?)\*\*/);
    return m ? m[1].replace(/\$/g, '') : null;
  }
  if (title.includes('Overall Score')) {
    const m = body.match(/(\d+)\/10/);
    return m ? `${m[1]}/10` : null;
  }
  if (title.includes('Bugs') && body.toLowerCase().includes('no logical')) return 'None found';
  if (title.includes('Optimizations') && body.toLowerCase().includes('no further')) return 'None needed';
  return null;
}

function AiReviewModal({ code, language, description, onClose }) {
  const [reviewing, setReviewing] = useState(true);
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState('');
  const [openIdx, setOpenIdx] = useState(0);

  useEffect(() => {
    const fetchReview = async () => {
      try {
        const response = await axios.post(`${api}/aiReview`, { code, language, description });
        setParsed(parseReview(response.data.review));
      } catch (err) {
        setError(err.response?.data?.error || err.message || 'Failed to fetch review.');
      } finally {
        setReviewing(false);
      }
    };
    fetchReview();
  }, []);

  const score = parsed?.score ?? null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.modalTitle}>
            <span className={styles.aiIcon}>✦</span>
            AI code review
          </div>
          <button className={styles.modalClose} onClick={onClose}>✕</button>
        </div>

        {/* Score bar */}
        {!reviewing && score !== null && (
          <div className={styles.scoreBar}>
            <div>
              <div className={styles.scoreLabel}>Overall score</div>
              <div className={styles.scoreVal}>
                {score} <span className={styles.scoreOf}>/ 10</span>
              </div>
              {parsed.sections.find(s => s.title.includes('Overall'))?.body
                .match(/\*\*Summary:\*\*\s*(.+)/)?.[1] &&
                <div className={styles.scoreSummary}>
                  {parsed.sections.find(s => s.title.includes('Overall')).body
                    .match(/\*\*Summary:\*\*\s*(.+)/)[1]}
                </div>
              }
            </div>
            <div className={styles.scoreDots}>
              {Array.from({length: 10}, (_, i) => (
                <div key={i} className={`${styles.dot} ${i < score ? styles.dotFilled : styles.dotEmpty}`} />
              ))}
              <div className={styles.langChip}>{language === 'cpp' ? 'C++17' : language === 'python' ? 'Python 3' : 'Java 21'}</div>
            </div>
          </div>
        )}

        {/* Body */}
        <div className={styles.modalBody}>
          {reviewing ? (
            <div className={styles.aiLoading}>
              <div className={styles.aiSpinner}></div>
              <p>Analyzing your code...</p>
            </div>
          ) : error ? (
            <div className={styles.reviewError}>{error}</div>
          ) : (
            <div className={styles.sections}>
              {parsed.sections.map((sec, i) => {
                const meta = Object.entries(SECTION_META).find(([k]) => sec.title.includes(k))?.[1]
                  || { icon: '•', iconBg: '#F1EFE8', badgeCls: 'badge-gray' };
                const badge = extractBadge(sec.title, sec.body);
                const isOpen = openIdx === i;
                return (
                  <div key={i} className={styles.section}>
                    <div className={styles.secHeader} onClick={() => setOpenIdx(isOpen ? -1 : i)}>
                      <div className={styles.secIcon} style={{ background: meta.iconBg }}>{meta.icon}</div>
                      <span className={styles.secTitle}>{sec.title}</span>
                      {badge && <span className={`${styles.secBadge} ${styles[meta.badgeCls]}`}>{badge}</span>}
                      <span className={`${styles.secChevron} ${isOpen ? styles.open : ''}`}>▾</span>
                    </div>
                    {isOpen && (
                      <div className={styles.secBody}>
                        <ReactMarkdown>{sec.body}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

// In main component:

// ── Verdict Badge ─────────────────────────────────────────────────────────────
function VerdictBadge({ verdict }) {
  if (!verdict) return null;
  const map = {
    AC: { label: "Accepted", cls: styles.verdictAC, icon: "✓" },
    WA: { label: "Wrong Answer", cls: styles.verdictWA, icon: "✗" },
    TLE: { label: "Time Limit Exceeded", cls: styles.verdictTLE, icon: "⏱" },
    RE: { label: "Runtime Error", cls: styles.verdictRE, icon: "💥" },
    CE: { label: "Compile Error", cls: styles.verdictCE, icon: "⚠" },
  };
  const v = map[verdict] || map.WA;
  return (
    <span className={`${styles.verdictBadge} ${v.cls}`}>
      {v.icon} {v.label}
    </span>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function CompilerSpecificProblem() {
  const [language, setLanguage] = useState("cpp");
  const [code, setCode] = useState(DEFAULT_CODE.cpp);

  const [output, setOutput] = useState("");
  const [verdict, setVerdict] = useState(null);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showAiReview, setShowAiReview] = useState(false);
  const [execTime, setExecTime] = useState(null);
  const [execMemory, setExecMemory] = useState(null);
  const [activeTab, setActiveTab] = useState("description"); // description | editorial | submissions
  const [fontSize, setFontSize] = useState(14);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const location = useLocation();
  const problem = location.state?.newProblem || PROBLEM;
  const [stdin, setStdin] = useState(problem.examples[0]?.input || "");
  console.log(problem);
  
  const { user } = useAuth();
  
  // Resizable panel state
  const [leftWidth, setLeftWidth] = useState(40); // percent
  const [ioHeight, setIoHeight] = useState(30); // percent of right panel
  const draggingV = useRef(false);
  const draggingH = useRef(false);
  const containerRef = useRef(null);

  // ── Language switch ─────────────────────────────────────────────────────────
  const handleLanguageChange = (lang) => {
    setLanguage(lang);

    setCode(DEFAULT_CODE[lang]);
    setShowLangMenu(false);
    setOutput("");
    setVerdict(null);
  };

  // ── Resizable: vertical divider ─────────────────────────────────────────────
  const onMouseDownV = useCallback((e) => {
    e.preventDefault();
    draggingV.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, []);

  // ── Resizable: horizontal divider (I/O panel) ───────────────────────────────
  const onMouseDownH = useCallback((e) => {
    e.preventDefault();
    draggingH.current = true;
    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (draggingV.current) {
        const x = e.clientX - rect.left;
        const pct = (x / rect.width) * 100;
        setLeftWidth(Math.min(Math.max(pct, 20), 70));
      }
      if (draggingH.current) {
        // Height is relative to right panel (approximate)
        const rightTop = rect.top;
        const rightH = rect.height - 48; // minus topbar
        const y = e.clientY - rightTop - 48;
        const pct = 100 - (y / rightH) * 100;
        setIoHeight(Math.min(Math.max(pct, 15), 55));
      }
    };
    const onUp = () => {
      draggingV.current = false;
      draggingH.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  // ── Run ─────────────────────────────────────────────────────────────────────
  const handleRun = async () => {
    setRunning(true);
    setOutput("");
    setVerdict(null);
    setExecTime(null);
    setExecMemory(null);

    try {
      const response = await axios.post(`${api}/problem/run`, {
        language,
        code,
        stdin,
      });
      console.log(response.data.stdout);
      setOutput(response.data.stdout);
      setExecTime(response.data.execTime);
      // setExecMemory(response.data.execMemory);
      setRunning(false);
    } catch (error) {
      console.error("Error running code:", error);
      setOutput(
        error.response?.data?.stdout || error.message || "Something went wrong",
      );
      setRunning(false); // ← also move this here, not just finally
    } finally {
      setRunning(false);
    }
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setSubmitting(true);
    setOutput("");
    setVerdict(null);
    try {
      console.log(api);
      const response = await axios.post(`${api}/problem/submit`, {
        language,
        code,
        problemId: problem._id,
      });
      setVerdict(response.data.verdict || "Wrong Answer");
      setOutput(response.data.output || "");
      setExecTime(response.data.execTime || null);
      setExecMemory(response.data.execMemory || null);
    } catch (error) {
      console.error("Error submitting code:", error);
      setOutput(
        error.response?.data?.output || error.message || "Something went wrong",
      );
    } finally {
      setSubmitting(false);
    }
  };
  const ShowAiReview = () => {
    setShowAiReview(true);
  };

  const editorOptions = { ...MONACO_OPTIONS, fontSize };

  return (
    <div className={styles.root} ref={containerRef}>
      {/* ── Top Nav Bar ───────────────────────────────────────────────────── */}
      <header className={styles.topbar}>
        <div className={styles.topLeft}>
          <span className={styles.logo}>
            <span className={styles.logoBracket}>&lt;</span>
            JudgeX
            <span className={styles.logoBracket}>/&gt;</span>
          </span>
          <span className={styles.problemMeta}>{problem.problemName}</span>
        </div>

        <div className={styles.topActions}>
          {/* Language Selector */}
          <div className={styles.langSelector}>
            <button
              className={styles.langBtn}
              onClick={() => setShowLangMenu((v) => !v)}
            >
              <span>{LANGUAGE_META[language].icon}</span>
              <span>{LANGUAGE_META[language].label}</span>
              <span className={styles.chevron}>▾</span>
            </button>
            {showLangMenu && (
              <div className={styles.langMenu}>
                {Object.entries(LANGUAGE_META).map(([key, meta]) => (
                  <button
                    key={key}
                    className={`${styles.langMenuItem} ${language === key ? styles.active : ""}`}
                    onClick={() => handleLanguageChange(key)}
                  >
                    {meta.icon} {meta.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Font size */}
          <div className={styles.fontControls}>
            <button
              onClick={() => setFontSize((s) => Math.max(10, s - 1))}
              className={styles.fontBtn}
            >
              A-
            </button>
            <span className={styles.fontSize}>{fontSize}</span>
            <button
              onClick={() => setFontSize((s) => Math.min(22, s + 1))}
              className={styles.fontBtn}
            >
              A+
            </button>
          </div>

          {/* Action Buttons */}
          <button
            className={`${styles.btnAi} ${showAiReview ? styles.btnActive : ""}`}
            onClick={ShowAiReview}
          >
            <span className={styles.aiStar}>✦</span> AI Review
          </button>

          <button
            className={`${styles.btnRun} ${running ? styles.btnLoading : ""}`}
            onClick={handleRun}
            disabled={running || submitting}
          >
            {running ? (
              <>
                <span className={styles.spinner}></span> Running…
              </>
            ) : (
              <>
                <span>▶</span> Run
              </>
            )}
          </button>

          <button
            className={`${styles.btnSubmit} ${submitting ? styles.btnLoading : ""}`}
            onClick={handleSubmit}
            disabled={running || submitting}
          >
            {submitting ? (
              <>
                <span className={styles.spinner}></span> Judging…
              </>
            ) : (
              "Submit"
            )}
          </button>
        </div>
      </header>

      {/* ── Main Layout ───────────────────────────────────────────────────── */}
      <div className={styles.workspace}>
        {/* ── LEFT PANEL: Problem Statement ─────────────────────────────── */}
        <div className={styles.leftPanel} style={{ width: `${leftWidth}%` }}>
          {/* Tab Bar */}
          <div className={styles.tabBar}>
            {["description", "editorial", "submissions"].map((t) => (
              <button
                key={t}
                className={`${styles.tab} ${activeTab === t ? styles.tabActive : ""}`}
                onClick={() => setActiveTab(t)}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          <div className={styles.problemScroll}>
            {activeTab === "description" && (
              <div className={styles.problemContent}>
                {/* Title + Difficulty */}
                <div className={styles.problemHeader}>
                  <h1 className={styles.problemTitle}>{problem.problemName}</h1>
                  <span className={`${styles.diffBadge} ${styles.diffEasy}`}>
                    {problem.difficulty}
                  </span>
                </div>

                {/* Stats Row */}
                <div className={styles.statsRow}>
                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Acceptance</span>
                    <span className={styles.statVal}>
                      {problem.accepted && problem.tried
                        ? ((problem.accepted / problem.tried) * 100).toFixed(
                            1,
                          ) + "%"
                        : "—"}
                    </span>
                  </div>
                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Submissions</span>
                    <span className={styles.statVal}>{problem.tried}</span>
                  </div>
                </div>

                {/* Tags */}
                <div className={styles.tags}>
                  {problem.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Description */}
                <p
                  className={styles.desc}
                  dangerouslySetInnerHTML={{ __html: problem.description }}
                />
                <p className={styles.note}>📝 {problem.Note}</p>

                {/* Examples */}
                <h3 className={styles.sectionTitle}>Examples</h3>
                {problem.examples.map((ex, i) => (
                  <div key={i} className={styles.example}>
                    <div className={styles.exampleLabel}>Example {i + 1}</div>
                    <div className={styles.ioBlock}>
                      <div className={styles.ioRow}>
                        <span className={styles.ioKey}>Input:</span>
                        <code className={styles.ioVal}>{ex.input}</code>
                      </div>
                      <div className={styles.ioRow}>
                        <span className={styles.ioKey}>Output:</span>
                        <code className={styles.ioVal}>{ex.output}</code>
                      </div>
                      <div className={styles.ioRow}>
                        <span className={styles.ioKey}>Explanation:</span>
                        <span className={styles.ioExplain}>
                          {ex.explanation}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Constraints */}
                <h3 className={styles.sectionTitle}>Constraints</h3>
                <ul className={styles.constraintList}>
                  {Array.isArray(problem.constraints) ? (
                    problem.constraints.map((c, i) => (
                      <li key={i} className={styles.constraintItem}>
                        <span className={styles.bullet}>▸</span> {c}
                      </li>
                    ))
                  ) : (
                    <li className={styles.constraintItem}>
                      <span className={styles.bullet}>▸</span>{" "}
                      {problem.constraints}
                    </li>
                  )}
                </ul>
              </div>
            )}

            {activeTab === "editorial" && (
              <div className={styles.problemContent}>
                <h2 className={styles.sectionTitle}>Editorial</h2>
                <p className={styles.desc}>{problem.editorial}</p>
                <p className={styles.desc}>
                  <strong>Time Complexity:</strong> O(1)
                  <br />
                  <strong>Space Complexity:</strong> O(1)
                </p>
              </div>
            )}

            {activeTab === "submissions" && (
              <div className={styles.problemContent}>
                <h2 className={styles.sectionTitle}>My Submissions</h2>
                <div className={styles.submissionList}>
                  {[
                    {
                      status: "AC",
                      lang: "C++17",
                      time: "8ms",
                      mem: "3.1 MB",
                      ago: "2 min ago",
                    },
                    {
                      status: "WA",
                      lang: "Python 3",
                      time: "—",
                      mem: "—",
                      ago: "1 hr ago",
                    },
                  ].map((s, i) => (
                    <div key={i} className={styles.submissionRow}>
                      <span
                        className={`${styles.subStatus} ${s.status === "AC" ? styles.subAC : styles.subWA}`}
                      >
                        {s.status === "AC" ? "✓" : "✗"}{" "}
                        {s.status === "AC" ? "Accepted" : "Wrong Answer"}
                      </span>
                      <span className={styles.subLang}>{s.lang}</span>
                      <span className={styles.subMeta}>{s.time}</span>
                      <span className={styles.subMeta}>{s.mem}</span>
                      <span className={styles.subAgo}>{s.ago}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Vertical Divider ──────────────────────────────────────────── */}
        <div className={styles.dividerV} onMouseDown={onMouseDownV}>
          <div className={styles.dividerHandle}></div>
        </div>

        {/* ── RIGHT PANEL: Editor + I/O ──────────────────────────────────── */}
        <div
          className={styles.rightPanel}
          style={{ width: `${100 - leftWidth}%` }}
        >
          {/* ── Editor area ───────────────────────────────────────────────── */}
          <div
            className={styles.editorArea}
            style={{ height: `${100 - ioHeight}%` }}
          >
            <div className={styles.editorHeader}>
              <span className={styles.editorFilename}>
                {language === "cpp"
                  ? "solution.cpp"
                  : language === "python"
                    ? "solution.py"
                    : "Main.java"}
              </span>
              <div className={styles.editorHeaderRight}>
                {verdict && <VerdictBadge verdict={verdict} />}
                {execTime && (
                  <span className={styles.execMeta}>
                    ⏱ {execTime} · 💾 {execMemory}
                  </span>
                )}
              </div>
            </div>

            <div className={styles.monacoWrap}>
              <CodeEditor language={language} code={code} setCode={setCode} />
            </div>
          </div>

          {/* ── Horizontal Divider ────────────────────────────────────────── */}
          <div className={styles.dividerH} onMouseDown={onMouseDownH}>
            <div className={styles.dividerHandleH}></div>
          </div>

          {/* ── I/O Panel ─────────────────────────────────────────────────── */}
          <div className={styles.ioPanel} style={{ height: `${ioHeight}%` }}>
            <div className={styles.ioColumns}>
              {/* STDIN */}
              <div className={styles.ioColumn}>
                <div className={styles.ioColHeader}>
                  <span className={styles.ioColLabel}>
                    <span className={styles.ioColIcon}>⌨</span> Standard Input
                  </span>
                  <button
                    className={styles.ioClearBtn}
                    onClick={() => setStdin("")}
                  >
                    Clear
                  </button>
                </div>
                <textarea
                  className={styles.ioTextarea}
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  placeholder="Enter custom input here..."
                  spellCheck={false}
                />
              </div>

              {/* Divider */}
              <div className={styles.ioDivider}></div>

              {/* STDOUT */}
              <div className={styles.ioColumn}>
                <div className={styles.ioColHeader}>
                  <span className={styles.ioColLabel}>
                    <span className={styles.ioColIcon}>◉</span> Output
                    {verdict && <VerdictBadge verdict={verdict} />}
                  </span>
                  <button
                    className={styles.ioClearBtn}
                    onClick={() => {
                      setOutput("");
                      setVerdict(null);
                      setExecTime(null);
                    }}
                  >
                    Clear
                  </button>
                </div>
                <div
                  className={`${styles.ioOutput} ${verdict === "AC" ? styles.outputAC : verdict === "WA" ? styles.outputWA : ""}`}
                >
                  {running || submitting ? (
                    <div className={styles.outputLoading}>
                      <div className={styles.outputSpinner}></div>
                      <span>
                        {submitting
                          ? "Judging against all test cases…"
                          : "Executing…"}
                      </span>
                    </div>
                  ) : output ? (
                    <pre className={styles.outputText}>{output}</pre>
                  ) : (
                    <span className={styles.outputPlaceholder}>
                      Output will appear here after you run your code.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── AI Review Modal ────────────────────────────────────────────────── */}
      {showAiReview && (
        <AiReviewModal
          code={code}
          language={language}
          description={problem?.description}
          onClose={() => setShowAiReview(false)}
        />
      )}
    </div>
  );
}
