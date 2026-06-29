import React, { useState } from "react";
import styles from "./Login.module.css";
import axios from "axios";
import { useAuth } from "../Context/userContext.jsx";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [Email, setEmail] = useState("");
  const [Password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const api = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${api}/userAuth/login`, {
        
        Email,
        password: Password,
      },{
        withCredentials: true,
      }
    );
      if (response.status === 200) {
        login(response.data.userData);
        navigate("/dashboard");
      }
    } catch (error) {
      alert(error?.response?.data?.message || "Something went wrong");
      console.log(api);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.watermarkLayer} aria-hidden="true">
        {Array.from({ length: 24 }).map((_, i) => (
          <span key={i} className={styles.watermarkText}>
            COBRA CODER
          </span>
        ))}
      </div>

      <div className={styles.loginBox}>
        <div className={styles.logoArea}>
          <div className={styles.logoIcon}>🐍</div>
          <h1 className={styles.brand}>Cobra Coder</h1>
        </div>

        <h2 className={styles.title}>Sign In</h2>
        <p className={styles.subtitle}>Enter your credentials to continue</p>

        <form onSubmit={handleLogin} className={styles.form}>
          <div className={styles.inputGroup}>
            <span className={styles.prefix}>✉️</span>
            <input
              className={styles.mobileInput}
              type="email"
              placeholder="Email Address"
              value={Email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <span className={styles.prefix}>🔒</span>
            <input
              className={styles.mobileInput}
              type="password"
              placeholder="Password"
              value={Password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className={styles.primaryBtn}
            disabled={!Email || !Password || loading}
          >
            {loading ? (
              <span className={styles.loadingRow}>
                <span className={styles.spinner} />
                Signing in...
              </span>
            ) : (
              "Sign In"
            )}
          </button>

          <div className={styles.resendRow}>
            <span className={styles.resendText}>New here?</span>
            <button
              type="button"
              className={styles.resendBtn}
              onClick={() => navigate("/auth/register")}
            >
              Create Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;