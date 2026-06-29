import { useState, useMemo, useEffect } from "react";
import styles from "./Leaderboard.module.css";
import Navbar from "./Navbar";
import axios from "axios";

const api = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
console.log(`API URL: ${import.meta.env.VITE_BACKEND_URL}`);
const MOCK_USERS = [
  { rank: 1,  prev: 1,  name: "Aryan Mehta",     username: "aryan_cp",    coins: 9840, solved: 312, easy: 98,  medium: 156, hard: 58, streak: 41, country: "IN" },
  { rank: 2,  prev: 3,  name: "Priya Sharma",    username: "priya_codes", coins: 9210, solved: 289, easy: 87,  medium: 142, hard: 60, streak: 33, country: "IN" },
  { rank: 3,  prev: 2,  name: "Ethan Clarke",    username: "ethan_x",     coins: 8970, solved: 275, easy: 90,  medium: 138, hard: 47, streak: 28, country: "US" },
  { rank: 4,  prev: 6,  name: "Liu Wei",         username: "liuwei99",    coins: 8540, solved: 261, easy: 80,  medium: 131, hard: 50, streak: 22, country: "CN" },
  { rank: 5,  prev: 4,  name: "Sara Ndiaye",     username: "sara_nd",     coins: 7990, solved: 244, easy: 78,  medium: 122, hard: 44, streak: 19, country: "SN" },
  { rank: 6,  prev: 5,  name: "Carlos Ruiz",     username: "carlos_r",    coins: 7410, solved: 230, easy: 72,  medium: 115, hard: 43, streak: 15, country: "MX" },
  { rank: 7,  prev: 7,  name: "Ananya Roy",      username: "ananya_r",    coins: 6880, solved: 215, easy: 70,  medium: 108, hard: 37, streak: 12, country: "IN" },
  { rank: 8,  prev: 10, name: "Jake Thornton",   username: "jake_t",      coins: 6340, solved: 199, easy: 65,  medium: 100, hard: 34, streak: 9,  country: "GB" },
  { rank: 9,  prev: 8,  name: "Mei Lin",         username: "meilin_dev",  coins: 5920, solved: 184, easy: 62,  medium: 94,  hard: 28, streak: 7,  country: "CN" },
  { rank: 10, prev: 9,  name: "Omar Hassan",     username: "omar_h",      coins: 5500, solved: 170, easy: 58,  medium: 88,  hard: 24, streak: 5,  country: "EG" },
  { rank: 11, prev: 13, name: "Silu Das",        username: "silu_cp",     coins: 5100, solved: 155, easy: 55,  medium: 80,  hard: 20, streak: 4,  country: "IN" },
  { rank: 12, prev: 11, name: "Fatima Al-Zahra", username: "fatima_az",   coins: 4780, solved: 140, easy: 50,  medium: 72,  hard: 18, streak: 3,  country: "MA" },
  { rank: 13, prev: 12, name: "Ivan Petrov",     username: "ivan_p",      coins: 4420, solved: 128, easy: 48,  medium: 65,  hard: 15, streak: 2,  country: "RU" },
  { rank: 14, prev: 14, name: "Aisha Patel",     username: "aisha_p",     coins: 4100, solved: 115, easy: 44,  medium: 58,  hard: 13, streak: 1,  country: "IN" },
  { rank: 15, prev: 16, name: "Tom Nguyen",      username: "tom_ng",      coins: 3780, solved: 102, easy: 40,  medium: 50,  hard: 12, streak: 0,  country: "VN" },
];

const AVATAR_COLORS = [
  "#2d7ef7", "#7c3aed", "#059669", "#ea580c", "#dc2626",
  "#0891b2", "#c026d3", "#65a30d", "#d97706", "#0f766e",
  "#9333ea", "#e11d48", "#2563eb", "#16a34a", "#b45309",
];

const PODIUM_META = [
  { pos: 1, crown: "👑", cardCls: styles.gold,   label: "1st" },
  { pos: 2, crown: "🥈", cardCls: styles.silver, label: "2nd" },
  { pos: 3, crown: "🥉", cardCls: styles.bronze, label: "3rd" },
];

const RANK_CHANGE = (u) => {
  const diff = u.prev - u.rank;
  if (diff > 0) return { label: `↑${diff}`,           cls: styles.up   };
  if (diff < 0) return { label: `↓${Math.abs(diff)}`, cls: styles.down };
  return              { label: "—",                    cls: styles.same };
};

function Avatar({ name, idx }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const bg = AVATAR_COLORS[idx % AVATAR_COLORS.length];
  return (
    <div className={styles.avatar} style={{ background: bg }}>
      {initials}
    </div>
  );
}

function DiffBar({ easy, medium, hard }) {
  const total = easy + medium + hard || 1;
  return (
    <div
      className={styles.diffBar}
      title={`Easy: ${easy} / Medium: ${medium} / Hard: ${hard}`}
    >
      <div className={styles.diffEasy}   style={{ width: `${(easy   / total) * 100}%` }} />
      <div className={styles.diffMedium} style={{ width: `${(medium / total) * 100}%` }} />
      <div className={styles.diffHard}   style={{ width: `${(hard   / total) * 100}%` }} />
    </div>
  );
}

export default function Leaderboard() {
  // ── State ──────────────────────────────────────────────────────────────────
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [search,  setSearch]  = useState("");
  const [page,    setPage]    = useState(1);

  const PER_PAGE = 10;

  // ── Fetch ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(`${api}/users/leaderboard`);
        const rawUsers = response.data;

        const normalized = rawUsers.map((user, index) => ({
          rank:     index + 1,
          prev:     user.prevRank ?? index + 1,
          name:     user.name,
          username: user.CodeforceHandle || user.email?.split("@")[0] || "—",
          coins:    user.coins   ?? 0,
          solved:   (user.easy ?? 0) + (user.medium ?? 0) + (user.hard ?? 0),
          easy:     user.easy    ?? 0,
          medium:   user.medium  ?? 0,
          hard:     user.hard    ?? 0,
          streak:   user.streak  ?? 0,
          country:  user.country ?? null,
        }));

        setUsers(normalized);
      } catch (err) {
        console.error("Leaderboard fetch failed:", err);
        setError("Failed to load leaderboard. Showing demo data.");
        setUsers(MOCK_USERS);            // fallback so UI is never empty
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  // ── Derived data — all from `users` state, never from MOCK_USERS ───────────
  const ME = users[10] ?? users[0] ?? null;   // replace index with auth lookup when ready

  const filtered = useMemo(
    () =>
      users.filter(
        (u) =>
          u.name.toLowerCase().includes(search.toLowerCase()) ||
          u.username.toLowerCase().includes(search.toLowerCase()),
      ),
    [search, users],
  );

  const top3       = users.slice(0, 3);
  const rest       = filtered.filter((u) => u.rank > 3);
  const totalPages = Math.ceil(rest.length / PER_PAGE);
  const pageSlice  = rest.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <Navbar />
      <div className={styles.page}>

        {/* ── Loading / Error banners ── */}
        {loading && (
          <div className={styles.loading}>Loading leaderboard…</div>
        )}
        {!loading && error && (
          <div className={styles.error}>{error}</div>
        )}

        {/* ── Hero ── */}
        <div className={styles.hero}>
          <div className={styles.heroText}>
            <h1 className={styles.heroTitle}>🏆 Leaderboard</h1>
            <p className={styles.heroSub}>Top coders ranked by coins earned</p>
          </div>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              className={styles.searchInput}
              placeholder="Search by name or username…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {/* ── Podium — only render when we have at least 3 users ── */}
        {!loading && top3.length === 3 && (
          <div className={styles.podiumWrap}>
            {[1, 0, 2].map((i) => {
              const u = top3[i];
              const m = PODIUM_META[i];
              return (
                <div key={u.rank} className={`${styles.podiumCard} ${m.cardCls}`}>
                  <div className={styles.podiumCrown}>{m.crown}</div>
                  <Avatar name={u.name} idx={i} />
                  <div className={styles.podiumName}>{u.name}</div>
                  <div className={styles.podiumUser}>@{u.username}</div>
                  <div className={styles.podiumCoins}>🪙 {u.coins.toLocaleString()}</div>
                  <div className={styles.podiumSolved}>{u.solved} solved</div>
                  <DiffBar easy={u.easy} medium={u.medium} hard={u.hard} />
                  <div className={styles.podiumPos}>{m.label}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── My Rank card — only render when ME is resolved ── */}
        {!loading && ME && (
          <div className={styles.myRankCard}>
            <div className={styles.myRankLabel}>Your rank</div>
            <div className={styles.myRankNum}>#{ME.rank}</div>
            <Avatar name={ME.name} idx={ME.rank - 1} />
            <div className={styles.myRankName}>{ME.name}</div>
            <div className={styles.myRankCoins}>🪙 {ME.coins.toLocaleString()}</div>
            <div className={styles.myRankSolved}>{ME.solved} solved</div>
            <div className={styles.myRankChange}>
              <span className={styles.up}>↑2 this week</span>
            </div>
          </div>
        )}

        {/* ── Table ── */}
        {!loading && (
          <div className={styles.tableWrap}>
            <div className={styles.tableHead}>
              <div>#</div>
              <div>User</div>
              <div>Coins</div>
              <div>Solved</div>
              <div>Easy</div>
              <div>Medium</div>
              <div>Hard</div>
              <div>Streak</div>
              <div>Change</div>
            </div>

            {pageSlice.map((u, i) => {
              const rc   = RANK_CHANGE(u);
              const isMe = ME && u.username === ME.username;
              return (
                <div
                  key={u.rank}
                  className={`${styles.tableRow} ${isMe ? styles.myRow : ""}`}
                  style={{ animationDelay: `${i * 0.04}s` }}
                >
                  <div className={styles.rankNum}>{u.rank}</div>
                  <div className={styles.userCell}>
                    <Avatar name={u.name} idx={u.rank - 1} />
                    <div>
                      <div className={styles.userName}>
                        {u.name}
                        {isMe && <span className={styles.youBadge}>YOU</span>}
                      </div>
                      <div className={styles.userHandle}>@{u.username}</div>
                    </div>
                  </div>
                  <div className={styles.coinsCell}>🪙 {u.coins.toLocaleString()}</div>
                  <div className={styles.solvedCell}>{u.solved}</div>
                  <div className={styles.easyCell}>{u.easy}</div>
                  <div className={styles.medCell}>{u.medium}</div>
                  <div className={styles.hardCell}>{u.hard}</div>
                  <div className={styles.streakCell}>
                    {u.streak > 0
                      ? `🔥 ${u.streak}d`
                      : <span style={{ color: "#c8d5f0" }}>—</span>
                    }
                  </div>
                  <div className={`${styles.changeCell} ${rc.cls}`}>{rc.label}</div>
                </div>
              );
            })}

            {/* ── Pagination ── */}
            <div className={styles.pagination}>
              <span className={styles.pgInfo}>
                Showing{" "}
                {rest.length === 0
                  ? 0
                  : Math.min((page - 1) * PER_PAGE + 4, filtered.length + 3)}
                –{Math.min(page * PER_PAGE + 3, users.length)} of {users.length}
              </span>
              <div className={styles.pgBtns}>
                <button
                  className={styles.pgBtn}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← Prev
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    className={`${styles.pgBtn} ${n === page ? styles.pgActive : ""}`}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                ))}
                <button
                  className={styles.pgBtn}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}