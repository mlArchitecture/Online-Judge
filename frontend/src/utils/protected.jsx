import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/userContext.jsx";

export default function ProtectedRoute({ children }) {
  const { isLoggedIn, authLoading } = useAuth();
  console.log("ProtectedRoute →", { isLoggedIn, authLoading }); // ← add this
  if (authLoading) return <div>Loading...</div>; // wait for cookie check
  if (!isLoggedIn) return <Navigate to="/auth/login" />;
  return children;
}