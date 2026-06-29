import React, { useState, useEffect, useMemo } from "react";
import styles from "./Dashboard.module.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "./Navbar";

const TOPICS = [
  "All","Arrays","Strings","DP","Graphs","Trees",
  "Greedy","Binary Search","Two Pointers","Backtracking",
];

const MOCK_DUELS = [
  { a: "CodeNinja_X", b: "AlgoQueen",   rating: 1800 },
  { a: "ByteStorm",   b: "LoopBreaker", rating: 1600 },
  { a: "RecurseKing", b: "NullPtr",     rating: 1400 },
  { a: "DPmaster",    b: "GraphWiz",    rating: 2000 },
  { a: "BinaryBro",   b: "TreeHugger",  rating: 1500 },
  { a: "HashMaster",  b: "GreedyKing",  rating: 1700 },
  { a: "StackPop",    b: "QueueUp",     rating: 1300 },
  { a: "PtrArith",    b: "SegFault",    rating: 1900 },
];

const WEEK_DAYS = ["M","T","W","T","F","S","S"];
const SOLVED_DAYS = [true,true,true,true,false,false,false];
const TODAY_IDX = 4;

const RANK_LABELS = ["🥇","🥈","🥉","4","5","6","7"];
const RANK_CLASSES = [styles.r1,styles.r2,styles.r3,styles.rn,styles.rn,styles.rn,styles.rn];
const AVATAR_COLORS = ["#1a3a6e","#2e1a4e","#0d2e1a","#2e1a1a","#1a2e2e","#2e2e1a","#1a1a2e"];

const PER_PAGE = 10;

export default function Dashboard() {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [leaderboard, setLB]    = useState([]);
  const [topic, setTopic]       = useState("All");
  const [search, setSearch]     = useState("");
  const [diffFilter, setDiff]   = useState("");
  const [statusFilter, setStatus] = useState("");
  const [page, setPage]         = useState(1);
  const [loading, setLoading]   = useState(true);

  // ← use same env var as CompilerSpecificProblem
  const api = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const probRes = await axios.get(`${api}/problem`); // ← /problems not /problem/
        setProblems(probRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    return problems.filter((p) => {
      const topicOk  = topic === "All" || p.tags?.includes(topic); // ← tags array not topic string
      const nameOk   = p.problemName?.toLowerCase().includes(search.toLowerCase());
      const diffOk   = !diffFilter   || p.difficulty === diffFilter;
      const statusOk = !statusFilter || p.status === statusFilter;
      return topicOk && nameOk && diffOk && statusOk;
    });
  }, [problems, topic, search, diffFilter, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const pageSlice  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleTopicClick = (t) => { setTopic(t); setPage(1); };
  const handleSearch     = (e) => { setSearch(e.target.value); setPage(1); };
  const handleDiff       = (e) => { setDiff(e.target.value); setPage(1); };
  const handleStatus     = (e) => { setStatus(e.target.value); setPage(1); };

  const duelList = [...MOCK_DUELS, ...MOCK_DUELS];

  return (
    <>
    <Navbar />
    <div className={styles.dash}>
      {/* ══════════════ LEFT ══════════════ */}
      <div className={styles.left}>
        <div className={styles.dashHeader}>
          <div className={styles.dashTitle}>
            Problems <span>Arena</span>
          </div>
          <div className={styles.streakBadge}>🔥 23 day streak</div>
        </div>

        {/* Search + filters */}
        <div className={styles.searchRow}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              className={styles.searchInput}
              type="text"
              placeholder="Search problems..."
              value={search}
              onChange={handleSearch}
            />
          </div>
          <select className={styles.filterSelect} value={diffFilter} onChange={handleDiff}>
            <option value="">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select className={styles.filterSelect} value={statusFilter} onChange={handleStatus}>
            <option value="">All status</option>
            <option value="solved">Solved</option>
            <option value="attempted">Attempted</option>
            <option value="none">Unsolved</option>
          </select>
        </div>

        {/* Topic tabs */}
        <div className={styles.topics}>
          {TOPICS.map((t) => (
            <button
              key={t}
              className={`${styles.topicTab} ${topic === t ? styles.active : ""}`}
              onClick={() => handleTopicClick(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Problems table */}
        <div className={styles.problemsWrap}>
          <div className={styles.probHeader}>
            <div>#</div>
            <div>Problem</div>
            <div>Difficulty</div>
            <div>Acceptance</div>
          </div>

          {loading ? (
            <div className={styles.loadingMsg}>Loading problems...</div>
          ) : pageSlice.length === 0 ? (
            <div className={styles.loadingMsg}>No problems found.</div>
          ) : (
            pageSlice.map((p, i) => (
              <div
                key={p._id}
                className={styles.probRow}
                style={{ animationDelay: `${i * 0.04}s` }}
                onClick={() => navigate(`/problems/${p._id}`, { state: { newProblem: p } })}
              >
                <div className={styles.probNum}>
                  {p.serialNo || i + 1 + (page - 1) * PER_PAGE}
                </div>
                <div className={styles.probName}>
                  {p.problemName}
                  {/* ← show first tag instead of p.topic */}
                  <small>{p.tags?.[0] || ""}</small>
                </div>
                <div>
                  <span className={`${styles.diff} ${styles[p.difficulty]}`}>
                    {p.difficulty?.charAt(0).toUpperCase() + p.difficulty?.slice(1)}
                  </span>
                </div>
                <div className={styles.acc}>
                  {p.accepted && p.tried
                    ? ((p.accepted / p.tried) * 100).toFixed(1) + "%"
                    : "—"}
                </div>
              </div>
            ))
          )}

          {/* Pagination */}
          <div className={styles.pagination}>
            <div className={styles.pgInfo}>
              Showing {Math.min((page - 1) * PER_PAGE + 1, filtered.length)}–
              {Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
            </div>
            <div className={styles.pgBtns}>
              <button className={styles.pgBtn} onClick={() => setPage((p) => Math.max(1, p - 1))}>← Prev</button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={`${styles.pgBtn} ${n === page ? styles.pgActive : ""}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button className={styles.pgBtn} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next →</button>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════ RIGHT ══════════════ */}
      <div className={styles.right}>

        {/* Problem of the day */}
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <div className={styles.panelTitle}>💡 Problem of the day</div>
            <div className={styles.panelSub}>Daily challenge</div>
          </div>
          <div className={styles.potd}>
            <div className={styles.potdTitle}>Longest Palindromic Substring</div>
            <div className={styles.potdMeta}>
              <span className={`${styles.diff} ${styles.medium}`}>Medium</span>
              <span className={`${styles.tag} ${styles.dp}`}>DP</span>
              <span className={styles.cfRating}>CF <span>1600</span></span>
            </div>
            <button className={styles.potdBtn} onClick={() => navigate("/problems/potd")}>
              ▶ Solve now
            </button>
          </div>
        </div>

        {/* Streak */}
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <div className={styles.panelTitle}>📅 Weekly streak</div>
            <div className={styles.panelSub} style={{ color: "#22c55e" }}>23 days</div>
          </div>
          <div className={styles.streakPanel}>
            <div className={styles.streakLabel}>This week</div>
            <div className={styles.streakDays}>
              {WEEK_DAYS.map((d, i) => (
                <div
                  key={i}
                  className={`${styles.sDay} ${
                    i === TODAY_IDX ? styles.today :
                    SOLVED_DAYS[i] ? styles.done : styles.miss
                  }`}
                >
                  {d}
                </div>
              ))}
            </div>
            <div className={styles.streakStats}>
              <div className={styles.streakStat}>
                <div className={styles.streakNum} style={{ color: "#00d4ff" }}>23</div>
                <div className={styles.streakLabel2}>Current</div>
              </div>
              <div className={styles.streakStat}>
                <div className={styles.streakNum} style={{ color: "#f5c518" }}>41</div>
                <div className={styles.streakLabel2}>Best</div>
              </div>
              <div className={styles.streakStat}>
                <div className={styles.streakNum} style={{ color: "#8fa3c8" }}>189</div>
                <div className={styles.streakLabel2}>Total solved</div>
              </div>
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <div className={styles.panelTitle}>🏆 Leaderboard</div>
            <div className={styles.panelSub}>By coins</div>
          </div>
          {leaderboard.slice(0, 7).map((u, i) => (
            <div key={i} className={styles.lbRow}>
              <div className={`${styles.lbRank} ${RANK_CLASSES[i]}`}>{RANK_LABELS[i]}</div>
              <div className={styles.lbAvatar} style={{ background: AVATAR_COLORS[i] }}>
                {u.name?.slice(0, 2).toUpperCase()}
              </div>
              <div className={styles.lbName}>
                {u.name}
                <small>@{u.username}</small>
              </div>
              <div className={styles.lbCoins}>🪙 {u.coins?.toLocaleString()}</div>
            </div>
          ))}
        </div>

        {/* Live duels */}
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <div className={styles.panelTitle}>
              <span className={styles.liveDot}></span> Live duels
            </div>
            <div className={styles.panelSub} style={{ color: "#22c55e" }}>
              {MOCK_DUELS.length} active
            </div>
          </div>
          <div className={styles.duelsWrap}>
            <div className={styles.duelsTrack}>
              {duelList.map((d, i) => (
                <div key={i} className={styles.duelItem}>
                  <span className={styles.liveDot}></span>
                  <div className={styles.duelNames}>
                    <b>{d.a}</b> vs <b>{d.b}</b>
                  </div>
                  <span className={styles.duelVs}>VS</span>
                  <span className={styles.duelRating}>{d.rating}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
    </>
  );
}