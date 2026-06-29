import React, { useState, useEffect, useRef } from "react";
import styles from "./Navbar.module.css";
import { useAuth } from "../Context/userContext.jsx";
import { Link, useNavigate } from "react-router-dom";

const MOCK_NOTIFICATIONS = [
  { id: 1, type: "success", icon: "✅", title: "Problem Solved!", body: "You solved 'Two Sum' in optimal time.", time: "2m ago", unread: true },
  { id: 2, type: "war",     icon: "⚔️", title: "Code War Challenge", body: "Rahul challenged you to a Code War!", time: "15m ago", unread: true },
  { id: 3, type: "coin",    icon: "🪙", title: "Coins Earned", body: "You earned 50 coins for daily streak.", time: "1h ago", unread: true },
  { id: 4, type: "ai",      icon: "🤖", title: "AI Review Ready", body: "Your solution for 'Merge Sort' has been reviewed.", time: "3h ago", unread: false },
  { id: 5, type: "rank",    icon: "🏆", title: "Rank Up!", body: "You climbed to #42 on the leaderboard.", time: "1d ago", unread: false },
];

function Navbar() {
  const { isLoggedIn, user } = useAuth();
  const [scrolled, setScrolled]           = useState(false);
  const [menuOpen, setMenuOpen]           = useState(false);
  const [profileOpen, setProfileOpen]     = useState(false);
  const [notifOpen, setNotifOpen]         = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const profileRef = useRef(null);
  const notifRef   = useRef(null);
  const navigate   = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current   && !notifRef.current.contains(e.target))   setNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));

  const navLinks = [
    { label: "Code War",    icon: "⚔️", path: "/codewar" },
    { label: "Leaderboard", icon: "🏆", path: "/leaderboard" },
  ];

  const profileMenuItems = [
    { icon: "✏️", label: "Edit Profile", path: "/profile/edit" },
    { icon: "📄", label: "Submissions",  path: "/submissions" },
    { icon: "🪙", label: "My Coins",     path: "/coins" },
    { icon: "🚪", label: "Logout",       path: "/logout", danger: true },
  ];

  return (
    <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ""}`}>

      {/* ── Brand ── */}
      <Link to="/dashboard" className={styles.brand}>
        <span className={styles.brandIcon}>🐍</span>
        <span className={styles.brandName}>
          Cobra<span className={styles.brandAccent}>Coder</span>
        </span>
      </Link>

      {/* ── Desktop Nav Links ── */}
      <ul className={styles.navLinks}>
        {navLinks.map((link) => (
          <li key={link.label}>
            <Link to={link.path} className={styles.navLink}>
              <span className={styles.navLinkIcon}>{link.icon}</span>
              {link.label}
              <span className={styles.navLinkUnderline} />
            </Link>
          </li>
        ))}
      </ul>

      {/* ── Right Side ── */}
      <div className={styles.navRight}>

        {isLoggedIn ? (
          <>
            {/* ── Notification Bell ── */}
            <div className={styles.notifWrapper} ref={notifRef}>
              <button
                className={styles.notifBtn}
                aria-label="Notifications"
                onClick={() => { setNotifOpen((p) => !p); setProfileOpen(false); }}
              >
                <span className={styles.notifIcon}>🔔</span>
                {unreadCount > 0 && (
                  <span className={styles.notifBadge}>{unreadCount}</span>
                )}
              </button>

              {notifOpen && (
                <div className={styles.notifDropdown}>
                  <div className={styles.notifHeader}>
                    <span className={styles.notifTitle}>Notifications</span>
                    {unreadCount > 0 && (
                      <button className={styles.markReadBtn} onClick={markAllRead}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className={styles.notifList}>
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`${styles.notifItem} ${n.unread ? styles.notifUnread : ""}`}
                      >
                        <span className={styles.notifItemIcon}>{n.icon}</span>
                        <div className={styles.notifItemBody}>
                          <p className={styles.notifItemTitle}>{n.title}</p>
                          <p className={styles.notifItemText}>{n.body}</p>
                          <span className={styles.notifItemTime}>{n.time}</span>
                        </div>
                        {n.unread && <span className={styles.unreadDot} />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Profile Chip + Dropdown ── */}
            <div className={styles.profileWrapper} ref={profileRef}>
              <div
                className={styles.profileChip}
                onClick={() => { setProfileOpen((p) => !p); setNotifOpen(false); }}
              >
                <div className={styles.avatarRing}>
                  <div className={styles.avatar}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                </div>
                <span className={styles.profileName}>{user.name}</span>
                <span className={`${styles.profileCaret} ${profileOpen ? styles.caretOpen : ""}`}>▾</span>
              </div>

              {profileOpen && (
                <div className={styles.profileDropdown}>
                  <div className={styles.dropdownHeader}>
                    <div className={styles.dropdownAvatar}>
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className={styles.dropdownName}>{user.name}</p>
                      <p className={styles.dropdownRole}>Pro Member</p>
                    </div>
                  </div>
                  <div className={styles.dropdownDivider} />
                  {profileMenuItems.map((item) => (
                    <Link
                      key={item.label}
                      to={item.path}
                      className={`${styles.dropdownItem} ${item.danger ? styles.dropdownDanger : ""}`}
                      onClick={() => setProfileOpen(false)}
                    >
                      <span className={styles.dropdownItemIcon}>{item.icon}</span>
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          /* ── Auth Buttons (logged out) ── */
          <div className={styles.authBtns}>
            <Link to="/auth/login"    className={styles.loginBtn}>Login</Link>
            <Link to="/auth/register" className={styles.signupBtn}>Sign Up</Link>
          </div>
        )}
      </div>

      {/* ── Mobile Hamburger ── */}
      <button
        className={`${styles.hamburger} ${menuOpen ? styles.open : ""}`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Menu"
      >
        <span /><span /><span />
      </button>

      {/* ── Mobile Drawer ── */}
      {menuOpen && (
        <div className={styles.mobileDrawer}>
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.path}
              className={styles.mobileLink}
              onClick={() => setMenuOpen(false)}
            >
              <span>{link.icon}</span> {link.label}
            </Link>
          ))}
          <div className={styles.mobileDivider} />
          {isLoggedIn ? (
            <>
              <div className={styles.mobileLink} onClick={() => { navigate("/profile/edit");    setMenuOpen(false); }}>✏️ Edit Profile</div>
              <div className={styles.mobileLink} onClick={() => { navigate("/submissions");     setMenuOpen(false); }}>📄 Submissions</div>
              <div className={styles.mobileLink} onClick={() => { navigate("/coins");           setMenuOpen(false); }}>🪙 My Coins</div>
              <div className={styles.mobileLink} onClick={() => { navigate("/logout");          setMenuOpen(false); }}>🚪 Logout</div>
            </>
          ) : (
            <>
              <Link to="/auth/login"    className={styles.mobileLink} onClick={() => setMenuOpen(false)}>🔑 Login</Link>
              <Link to="/auth/register" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>🆕 Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;