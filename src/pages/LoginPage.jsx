import { Navigate } from "react-router-dom";
import { useAuth } from "../features/auth/context/AuthContext";
import Login from "../features/auth/components/Login";

export default function LoginPage() {
  const { currentUser } = useAuth();

  // Already signed in — no reason to show the login form
  if (currentUser) return <Navigate to="/" replace />;

  return <Login />;
}
