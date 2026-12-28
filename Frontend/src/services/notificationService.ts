
import { API_BASE_URL } from "../config/api";

export type NotificationType =
  | "DEPARTMENT_ASSIGNED"
  | "DEPARTMENT_REASSIGNED"
  | "STATUS_CHANGED"
  | "COMMENT_ADDED";

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  isRead: boolean;
  recipientId: string;
  actorId: string | null;
  requestId: string;
  createdAt: string;
}

export interface NotificationResponse {
  notifications: Notification[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};


// GET: Fetch notifications
export const getNotifications = async (
  filter = "all",
  page = 1,
  limit = 10
): Promise<NotificationResponse> => {
  const response = await fetch(
    `${API_BASE_URL}/notifications?filter=${filter}&page=${page}&limit=${limit}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch notifications");
  }

  return data;
};

// GET: Fetch unread notification count
export const getUnreadCount = async (): Promise<number> => {
  const response = await fetch(
    `${API_BASE_URL}/notifications/unread-count`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch unread count");
  }

  return data;
};

// PATCH: Mark notification as read
export const markNotificationAsRead = async (
  notificationId: string
) => {
  const response = await fetch(
    `${API_BASE_URL}/notifications/${notificationId}/read`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to mark notification as read");
  }

  return data;
};


// PATCH: Mark all notifications as read
export const markAllNotificationsAsRead = async () => {
  const response = await fetch(
    `${API_BASE_URL}/notifications/mark-all-read`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to mark all notifications as read");
  }

  return data;
};

