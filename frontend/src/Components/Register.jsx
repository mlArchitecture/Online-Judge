import React, { useState, useRef } from "react";
import styles from "./Register.module.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";


function Register() {
  const navigate = useNavigate();
  const [Email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [name, setName] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const inputRefs = useRef([]);
  const api = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
  
  const isvalidPass=(pass)=>{
    if(pass.length >= 6 && /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(pass)) {
      return true;
    }
    return false;
  };
  const handleSendOtp = async (e) => {
    e.preventDefault();
    try {
      
      if (Email && /^\S+@\S+\.\S+$/.test(Email) && mobile.length==10 && name.trim().length > 0 && /^\d{10}$/.test(mobile) && isvalidPass(password)) {
        const response = await axios.post(`${api}/userAuth/register`, { Email, mobile, name, password });
        // console.log(Email, mobile, name);
        console.log(response.data);
        if(response.status === 200) {
          window.location.href="/auth/login";
        }
        alert(response.data.message);
        setOtpSent(true);
        
      } else {
        alert("Please enter valid details");
      }
    } catch (error) {
      console.log(error);
      alert("Something went wrong! Please try again later.");
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newOtp = [...otp];
    pasted.split("").forEach((char, i) => { newOtp[i] = char; });
    setOtp(newOtp);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      const enteredOtp = otp.join("");
      if (!/^\d{6}$/.test(enteredOtp)) {
        alert("Please enter a valid 6-digit OTP");
        return;
      }
      const response=await axios.post(`${api}/userAuth/verify-otp`, { Email, otp: enteredOtp });
      if (response.status === 200) {
        alert("Account created successfully! Welcome to Cobra Coder.");
        navigate("/auth/login");
      }
    } catch (error) {
      alert("An error occurred while verifying the OTP");
    }
  };

  const handleResend = () => {
    setOtp(["", "", "", "", "", ""]);
    inputRefs.current[0]?.focus();
    alert("OTP resent!");
  };

  const isFormValid = name.trim().length > 0 && mobile.length === 10 && /^\S+@\S+\.\S+$/.test(Email) && isvalidPass(password);

  return (
    <div className={styles.wrapper}>
      <div className={styles.watermarkLayer} aria-hidden="true">
        {Array.from({ length: 24 }).map((_, i) => (
          <span key={i} className={styles.watermarkText}>COBRA CODER</span>
        ))}
      </div>

      <div className={styles.loginBox}>
        <div className={styles.logoArea}>
          <div className={styles.logoIcon}>🐍</div>
          <h1 className={styles.brand}>Cobra Coder</h1>
        </div>

        <h2 className={styles.title}>{otpSent ? "Enter OTP" : "Create Account"}</h2>
        <p className={styles.subtitle}>
          {otpSent ? `OTP sent to ${Email}` : "Fill in your details to get started"}
        </p>

        {!otpSent ? (
          <form onSubmit={handleSendOtp} className={styles.form}>
            <div className={styles.inputGroup}>
              <span className={styles.prefix}>👤</span>
              <input
                className={styles.mobileInput}
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <span className={styles.prefix}>+91</span>
              <input
                className={styles.mobileInput}
                type="tel"
                placeholder="Mobile Number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                required
              />
            </div>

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
              <span className={styles.prefix}>✉️</span>
              <input
                className={styles.mobileInput}
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <p style={{display: !isFormValid ? "block" : "none", color: "red"}}>
              password should contain at least 8 characters, including uppercase, lowercase, and a number
            </p>
            <p className={styles.termsText}>
              By registering, you agree to our{" "}
              <a href="/terms" className={styles.termsLink} target="_blank" rel="noopener noreferrer">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="/privacy" className={styles.termsLink} target="_blank" rel="noopener noreferrer">
                Privacy Policy
              </a>
            </p>

            <button type="submit" className={styles.primaryBtn} disabled={!isFormValid}>
              Register & Send OTP
            </button>

            <div className={styles.resendRow}>
              <span className={styles.resendText}>Already have an account?</span>
              <button type="button" className={styles.resendBtn} onClick={() => navigate("/auth/login")}>
                Sign In
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerify} className={styles.form}>
            <div className={styles.otpRow} onPaste={handleOtpPaste}>
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  className={`${styles.otpBox} ${digit ? styles.otpFilled : ""}`}
                  type="tel"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  autoFocus={index === 0}
                />
              ))}
            </div>

            <button
              type="submit"
              className={styles.primaryBtn}
              disabled={otp.join("").length !== 6}
            >
              Verify OTP
            </button>

            <div className={styles.resendRow}>
              <span className={styles.resendText}>Didn't receive it?</span>
              <button type="button" className={styles.resendBtn} onClick={handleResend}>
                Resend OTP
              </button>
            </div>

            <button
              type="button"
              className={styles.backBtn}
              onClick={() => { navigate("/auth/login"); }}
            >
              ← Change Details
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Register;