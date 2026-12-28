
import {
  createContext,
  useContext,
  useEffect,
  useState, useCallback,
  type ReactNode,
} from "react";

import { useAuth } from "./AuthContext";
import { getUnreadCount } from "../services/notificationService";

interface NotificationContextType {
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
}

const NotificationContext = createContext<
  NotificationContextType | undefined
>(undefined);

export const NotificationProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const { token } = useAuth();

  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!token) {
      setUnreadCount(0);
      return;
    }

    try {
      const count = await getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error("Failed to fetch unread notifications:", error);
    }
  }, [token]);

     useEffect(() => {
  refreshUnreadCount();

  if (!token) return;

  const intervalId = window.setInterval(() => {
    void refreshUnreadCount();
  }, 30_000);

  return () => window.clearInterval(intervalId);
}, [token, refreshUnreadCount]);

  return (
    <NotificationContext.Provider
      value={{ unreadCount, refreshUnreadCount }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used within NotificationProvider"
    );
  }

  return context;
};
