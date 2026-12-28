
import { createContext, useContext, useState } from "react";
import { logoutUser } from "../services/authService";

interface AuthContextType {
  token: string | null;
  role: UserRole | null;
  user: AuthUser | null;
  login: (token: string, user: AuthUser) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export type UserRole = "ADMIN" | "EMPLOYEE";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}


const getRoleFromToken = (token: string | null): UserRole | null => {
  if (!token) return null;

  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );

    return payload.role === "ADMIN" || payload.role === "EMPLOYEE"
      ? payload.role
      : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {

  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );

  const [role, setRole] = useState<UserRole | null>(
      getRoleFromToken(localStorage.getItem("token"))
  );
  
  const [user, setUser] = useState<AuthUser | null>(() => {
      const savedUser = localStorage.getItem("user");
      if (!savedUser || savedUser === "undefined") {
          return null;
      }

      try {
          return JSON.parse(savedUser) as AuthUser;
      } catch {
          localStorage.removeItem("user");
          return null;
      }
  });

  const login = (newToken: string, newUser: AuthUser) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);

    localStorage.setItem("user", JSON.stringify(newUser));
    setUser(newUser);
    setRole(newUser.role);
  
  };

  const logout = async () => {

      try {
          if (token){
            await logoutUser(token);
          }
      } catch (err) {
          console.error("Logout failed:", err);
      } finally {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          setToken(null);
          setUser(null);
          setRole(null);
      }
  };

  return (
    <AuthContext.Provider value={{ token, role, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};
