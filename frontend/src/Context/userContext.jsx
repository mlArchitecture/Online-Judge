import { createContext, useContext, useState, useEffect } from "react";
import axios from 'axios';

axios.defaults.withCredentials = true;

const api = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null); // store name, email etc later
  const [authLoading, setLoading] = useState(true);
  

  useEffect(() => {
    const checkAuth = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${api}/userAuth/me`, {
          withCredentials: true, // ← sends the cookie automatically
        });
        setIsLoggedIn(true);
        setLoading(false);
        setUser(res.data.userData);
      } catch (error) {
        setUser(null); // not logged in
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = (userData) => {
    setIsLoggedIn(true);
    setUser(userData);
  };
  
  const logout = async () => {
    try{
      await axios.post(`${api}/userAuth/logout`, {}, {
        withCredentials: true
      });

      setIsLoggedIn(false);
      setUser(null);
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };
  
  

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, login, logout , authLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — so you don't import useContext everywhere
export function useAuth() {
  return useContext(AuthContext);
}