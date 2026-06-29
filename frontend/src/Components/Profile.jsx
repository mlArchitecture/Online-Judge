import React, { useState, useEffect } from "react";
import styles from "./Profile.module.css";
import { useAuth } from "../Context/userContext.jsx";
import { useSearchParams } from "react-router-dom";
import axios from "axios";


const api = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
const TABS = ["Edit Profile", "Submissions", "My Coins"];

const VERDICT_COLOR = {
  Accepted:        { bg: "#ecfdf5", color: "#059669", border: "#6ee7b7" },
  "Wrong Answer":  { bg: "#fef2f2", color: "#dc2626", border: "#fca5a5" },
  "Time Limit":    { bg: "#fff7ed", color: "#ea580c", border: "#fdba74" },
  "Runtime Error": { bg: "#fef2f2", color: "#dc2626", border: "#fca5a5" },
  "Compile Error": { bg: "#faf5ff", color: "#7c3aed", border: "#c4b5fd" },
};

const getRankColor = (rating) => {
  if (!rating) return "#808080";
  if (rating >= 2400) return "#ff3333";
  if (rating >= 2100) return "#ffbb55";
  if (rating >= 1900) return "#ff8c00";
  if (rating >= 1600) return "#3333ff";
  if (rating >= 1400) return "#03a89e";
  if (rating >= 1200) return "#008000";
  return "#808080";
};

export default function Profile() {
  const { user, login} = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read tab from URL ?tab=Submissions etc.
  const tabFromUrl = searchParams.get("tab") || "Edit Profile";
  const [activeTab, setActiveTab] = useState(
    TABS.includes(tabFromUrl) ? tabFromUrl : "Edit Profile"
  );

  // ── Edit Profile ──
  const [form, setForm]         = useState({ name: "", mobile: "", cfHandle: "" });
  const [saving, setSaving]     = useState(false);
  const [saveMsg, setSaveMsg]   = useState("");
  const [cfData, setCfData]     = useState(null);
  const [cfLoading, setCfLoading] = useState(false);
  const [cfError, setCfError]   = useState("");

  // ── Submissions ──
  const [submissions, setSubmissions] = useState([]);
  const [subLoading, setSubLoading]   = useState(false);

  // ── Coins ──
  const [coins, setCoins] = useState(null);
  const [coinHistory, setCoinHistory] = useState([]);

  // Populate form on mount
  useEffect(() => {
    if (user) {
      setForm({
        name:     user.name     || "",
        mobile:   user.mobile   || "",
        cfHandle: user.cfHandle || "",
      });
      setCoins(user.coins ?? 0);
    }
  }, [user]);

  // Fetch CF data if handle already saved
  useEffect(() => {
    if (user?.cfHandle) fetchCFData(user.cfHandle);
  }, [user]);

  // Fetch tab-specific data when tab changes
  useEffect(() => {
    setSearchParams({ tab: activeTab });
    if (activeTab === "Submissions") fetchSubmissions();
    if (activeTab === "My Coins")    fetchCoins();
  }, [activeTab]);

  const fetchCFData = async (handle) => {
    if (!handle) return;
    setCfLoading(true);
    setCfError("");
    try {
      const res  = await fetch(`https://codeforces.com/api/user.info?handles=${handle}`);
      const data = await res.json();
      if (data.status === "OK") {
        setCfData(data.result[0]);
      } else {
        setCfError("CF handle not found");
        setCfData(null);
      }
    } catch {
      setCfError("Failed to reach Codeforces API");
      setCfData(null);
    } finally {
      setCfLoading(false);
    }
  };

  const fetchSubmissions = async () => {
    setSubLoading(true);
    try {
        setSubmissions(user.submissions || []);
    } catch {
      console.log("Failed to fetch submissions");
    } finally {
      setSubLoading(false);
    }
  };

  const fetchCoins = async () => {
    try {
      
      setCoins(user.coins ?? 0);
    } catch {}
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMsg("");
    try {
      const res=await axios.put(`${api}/userAuth/profile`, form, { withCredentials: true });
      login({ ...user, ...form });
      setSaveMsg(res.data.message);
      if (form.cfHandle) fetchCFData(form.cfHandle);
    } catch (err) {
      setSaveMsg("❌ " + (err?.response?.data?.message || "Failed to update profile"));
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(""), 3500);
    }
  };

  return (
    <div className={styles.page}>

      {/* ── Profile Card ── */}
      <div className={styles.profileCard}>
        <div className={styles.avatar}>
          {user?.name?.slice(0, 2).toUpperCase() || "??"}
        </div>
        <div className={styles.profileInfo}>
          <div className={styles.profileName}>{user?.name || "—"}</div>
          <div className={styles.profileEmail}>{user?.email || "—"}</div>
          {user?.cfHandle && (
            <div className={styles.cfHandleBadge}>
              <span className={styles.cfIcon}>CF</span>
              {user.cfHandle}
              {cfData && (
                <span
                  className={styles.cfRatingBadge}
                  style={{ color: getRankColor(cfData.rating) }}
                >
                  {cfData.rating ?? "Unrated"} · {cfData.rank}
                </span>
              )}
            </div>
          )}
          {!user?.cfHandle && (
            <div className={styles.cfHandleEmpty} onClick={() => setActiveTab("Edit Profile")}>
              + Add Codeforces handle
            </div>
          )}
        </div>
        <div className={styles.coinsBig}>
          <span className={styles.coinsBigIcon}>🪙</span>
          <span className={styles.coinsBigVal}>{(coins ?? user?.coins ?? 0).toLocaleString()}</span>
          <small>coins</small>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button
            key={t}
            className={`${styles.tab} ${activeTab === t ? styles.tabActive : ""}`}
            onClick={() => setActiveTab(t)}
          >
            {t === "Edit Profile" && <span>✏️</span>}
            {t === "Submissions"  && <span>📋</span>}
            {t === "My Coins"     && <span>🪙</span>}
            {t}
          </button>
        ))}
      </div>

      <div className={styles.tabContent}>

        {/* ══════════ EDIT PROFILE ══════════ */}
        {activeTab === "Edit Profile" && (
          <div className={styles.editForm}>
            <div className={styles.sectionTitle}>Personal Information</div>
            <div className={styles.formGrid}>

              <div className={styles.formGroup}>
                <label className={styles.label}>Full Name</label>
                <input
                  className={styles.input}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Email Address</label>
                <input
                  className={`${styles.input} ${styles.inputDisabled}`}
                  value={user?.email || ""}
                  disabled
                />
                <small className={styles.hint}>Email cannot be changed</small>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Mobile Number</label>
                <input
                  className={styles.input}
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  placeholder="+91 XXXXXXXXXX"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Codeforces Handle</label>
                <div className={styles.cfInputRow}>
                  <input
                    className={styles.input}
                    value={form.cfHandle}
                    onChange={(e) => {
                      setForm({ ...form, cfHandle: e.target.value });
                      setCfData(null);
                      setCfError("");
                    }}
                    placeholder="e.g. tourist"
                  />
                  <button
                    className={styles.cfVerifyBtn}
                    onClick={() => fetchCFData(form.cfHandle)}
                    disabled={!form.cfHandle || cfLoading}
                  >
                    {cfLoading ? "..." : "Verify"}
                  </button>
                </div>

                {cfError && <div className={styles.cfErr}>{cfError}</div>}

                {/* CF Preview card */}
                {cfData && !cfError && (
                  <div className={styles.cfPreview}>
                    <img src={cfData.titlePhoto} alt="cf" className={styles.cfAvatar} />
                    <div className={styles.cfPreviewInfo}>
                      <div className={styles.cfPreviewName}>{cfData.handle}</div>
                      <div
                        className={styles.cfPreviewRank}
                        style={{ color: getRankColor(cfData.rating) }}
                      >
                        {cfData.rank}
                      </div>
                      <div className={styles.cfPreviewStats}>
                        <span>
                          Rating:{" "}
                          <b style={{ color: getRankColor(cfData.rating) }}>
                            {cfData.rating ?? "Unrated"}
                          </b>
                        </span>
                        <span>
                          Best:{" "}
                          <b style={{ color: getRankColor(cfData.maxRating) }}>
                            {cfData.maxRating ?? "—"}
                          </b>
                        </span>
                      </div>
                    </div>
                    <div className={styles.cfVerifiedBadge}>✓ Verified</div>
                  </div>
                )}
              </div>
            </div>

            {saveMsg && (
              <div
                className={`${styles.saveMsg} ${
                  saveMsg.includes("✅") ? styles.saveMsgOk : styles.saveMsgErr
                }`}
              >
                {saveMsg}
              </div>
            )}

            <div className={styles.saveBtnRow}>
              <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        )}

        {/* ══════════ SUBMISSIONS ══════════ */}
        {activeTab === "Submissions" && (
          <div className={styles.subsWrap}>
            {subLoading ? (
              <div className={styles.loadMsg}>⏳ Loading submissions...</div>
            ) : submissions.length === 0 ? (
              <div className={styles.emptyMsg}>
                <div className={styles.emptyIcon}>📭</div>
                <div className={styles.emptyTitle}>No submissions yet</div>
                <small>Solve a problem to see your history here</small>
              </div>
            ) : (
              <>
                <div className={styles.subStats}>
                  <div className={styles.subStat} style={{ borderColor: "#6ee7b7" }}>
                    <div className={styles.subStatVal} style={{ color: "#059669" }}>
                      {submissions.filter((s) => s.verdict === "Accepted").length}
                    </div>
                    <div className={styles.subStatLabel}>Accepted</div>
                  </div>
                  <div className={styles.subStat} style={{ borderColor: "#fca5a5" }}>
                    <div className={styles.subStatVal} style={{ color: "#dc2626" }}>
                      {submissions.filter((s) => s.verdict !== "Accepted").length}
                    </div>
                    <div className={styles.subStatLabel}>Failed</div>
                  </div>
                  <div className={styles.subStat} style={{ borderColor: "#c4b5fd" }}>
                    <div className={styles.subStatVal} style={{ color: "#7c3aed" }}>
                      {submissions.length}
                    </div>
                    <div className={styles.subStatLabel}>Total</div>
                  </div>
                  <div className={styles.subStat} style={{ borderColor: "#67e8f9" }}>
                    <div className={styles.subStatVal} style={{ color: "#0891b2" }}>
                      {submissions.length > 0
                        ? Math.round(
                            (submissions.filter((s) => s.verdict === "Accepted").length /
                              submissions.length) *
                              100
                          )
                        : 0}%
                    </div>
                    <div className={styles.subStatLabel}>Accuracy</div>
                  </div>
                </div>

                <div className={styles.subHeader}>
                  <div>#</div>
                  <div>Problem</div>
                  <div>Verdict</div>
                  <div>Language</div>
                  <div>Time</div>
                  <div>Date</div>
                </div>

                {submissions.map((s, i) => {
                  const vc =
                    VERDICT_COLOR[s.verdict] || VERDICT_COLOR["Wrong Answer"];
                  return (
                    <div
                      key={s._id || i}
                      className={styles.subRow}
                      style={{ animationDelay: `${i * 0.03}s` }}
                    >
                      <div className={styles.subNum}>{i + 1}</div>
                      <div className={styles.subName}>
                        {s.problemName || s.problemId || "—"}
                      </div>
                      <div>
                        <span
                          className={styles.verdict}
                          style={{
                            background: vc.bg,
                            color: vc.color,
                            border: `1.5px solid ${vc.border}`,
                          }}
                        >
                          {s.verdict}
                        </span>
                      </div>
                      <div className={styles.subLang}>{s.language || "—"}</div>
                      <div className={styles.subTime}>
                        {s.executionTime ? `${s.executionTime}ms` : "—"}
                      </div>
                      <div className={styles.subDate}>
                        {s.createdAt
                          ? new Date(s.createdAt).toLocaleDateString("en-IN")
                          : "—"}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* ══════════ MY COINS ══════════ */}
        {activeTab === "My Coins" && (
          <div className={styles.coinsPage}>
            {/* Big banner */}
            <div className={styles.coinsBanner}>
              <div className={styles.coinsBannerIcon}>🪙</div>
              <div className={styles.coinsBannerVal}>
                {(coins ?? user?.coins ?? 0).toLocaleString()}
              </div>
              <div className={styles.coinsBannerLabel}>Total Coins Earned</div>
            </div>

            {/* How to earn */}
            <div className={styles.sectionTitle} style={{ marginBottom: 12 }}>
              How to earn coins
            </div>
            <div className={styles.coinsInfoGrid}>
              <div className={styles.coinInfoCard} style={{ borderColor: "#6ee7b7" }}>
                <div className={styles.coinInfoIcon}>✅</div>
                <div className={styles.coinInfoVal} style={{ color: "#059669" }}>
                  +10
                </div>
                <div className={styles.coinInfoLabel}>Solve a problem</div>
              </div>
              <div className={styles.coinInfoCard} style={{ borderColor: "#fdba74" }}>
                <div className={styles.coinInfoIcon}>⚔️</div>
                <div className={styles.coinInfoVal} style={{ color: "#ea580c" }}>
                  +25
                </div>
                <div className={styles.coinInfoLabel}>Win a Code War</div>
              </div>
              <div className={styles.coinInfoCard} style={{ borderColor: "#c4b5fd" }}>
                <div className={styles.coinInfoIcon}>🔥</div>
                <div className={styles.coinInfoVal} style={{ color: "#7c3aed" }}>
                  +5
                </div>
                <div className={styles.coinInfoLabel}>Daily streak bonus</div>
              </div>
              <div className={styles.coinInfoCard} style={{ borderColor: "#67e8f9" }}>
                <div className={styles.coinInfoIcon}>📅</div>
                <div className={styles.coinInfoVal} style={{ color: "#0891b2" }}>
                  +15
                </div>
                <div className={styles.coinInfoLabel}>Problem of the day</div>
              </div>
            </div>

            {/* Recent activity from submissions */}
            <div className={styles.sectionTitle} style={{ marginBottom: 12 }}>
              Recent Activity
            </div>
            <div className={styles.coinsHistory}>
              {(user?.submissions || []).length === 0 ? (
                <div className={styles.emptyMsg}>
                  <div className={styles.emptyIcon}>🪙</div>
                  <div className={styles.emptyTitle}>No activity yet</div>
                  <small>Start solving to earn coins!</small>
                </div>
              ) : (
                (user?.submissions || []).slice(0, 8).map((s, i) => (
                  <div key={i} className={styles.coinsHistoryRow}>
                    <span className={styles.coinsHistoryIcon}>✅</span>
                    <span className={styles.coinsHistoryName}>
                      {s.problemName || "Problem solved"}
                    </span>
                    <span
                      className={styles.coinsHistoryAmt}
                      style={{ color: "#059669" }}
                    >
                      +10
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}