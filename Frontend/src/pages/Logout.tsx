
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

const Logout = () => {
  const navigate = useNavigate();
  const { token, logout } = useAuth();

  useEffect(() => {
    const handleLogout = async () => {
      try {
         if (token) {
            await logoutUser(token);
         }
      } catch (error) {
        console.error("Logout failed:", error);
      } finally {
        logout();
        navigate("/login", { replace: true });
      }
    };

    handleLogout();
  }, [logout, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-slate-600">Logging out...</p>
    </div>
  );
};

export default Logout;
