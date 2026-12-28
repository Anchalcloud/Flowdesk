import { useEffect, useState } from "react";
import {  getNotifications,  markNotificationAsRead, markAllNotificationsAsRead} from "../services/notificationService";
import type {  Notification }from "../services/notificationService";
import { useNotifications } from "../context/NotificationContext";
import {  Bell,  CheckCheck,  MessageSquare,  RefreshCw,  Building2,  ClipboardList,} from "lucide-react";

type NotificationFilter = "ALL" | "UNREAD" | "READ";

function Notifications() {
  const [activeFilter, setActiveFilter] =  useState<NotificationFilter>("ALL");

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { unreadCount, refreshUnreadCount } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingNotificationId, setUpdatingNotificationId] = useState<string | null>(null);
  const [markingAllAsRead, setMarkingAllAsRead] = useState(false);

  useEffect(() => {
 
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        setError("");

        const notificationData = await getNotifications(
          activeFilter.toLowerCase()
        );

        setNotifications(notificationData.notifications);

        await refreshUnreadCount();
        
      } catch (err) {
        setError( err instanceof Error  ? err.message  : "Failed to load notifications"  );
      } finally {
        setLoading(false);
      }
    };
      fetchNotifications();
  }, [activeFilter, refreshUnreadCount]);

  const handleMarkAsRead = async (notificationId: string) => {
    try {
        setUpdatingNotificationId(notificationId);
        await markNotificationAsRead(notificationId);

        setNotifications((prev) =>
          prev.map((notification) =>
            notification.id === notificationId
              ? { ...notification, isRead: true }
                : notification
        )
      );

      await refreshUnreadCount();
    } catch (err) {
      setError(  err instanceof Error  ? err.message  : "Failed to mark notification as read" );
    } finally {
      setUpdatingNotificationId(null);
    }
  };

    const handleMarkAllAsRead = async () => {
      try {
        setMarkingAllAsRead(true);
        await markAllNotificationsAsRead();

        if (activeFilter === "UNREAD") {
            setNotifications([]);
        } else {
            setNotifications((prev) =>
              prev.map((notification) => ({
                ...notification,
                isRead: true,
            }))
          );
        }

        await refreshUnreadCount();
      } catch (err) {
          setError(  err instanceof Error  ? err.message  : "Failed to mark all notifications as read"  );
      } finally {
          setMarkingAllAsRead(false);
      }
    };


    return (
        <div className="min-h-screen bg-gray-50 p-6">

        {/* Page Header */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div>

                  <h1 className="text-2xl font-bold text-gray-900">
                    Notifications
                  </h1>

                  <p className="mt-1 text-sm text-gray-500">
                    Stay updated on your requests and activities.
                  </p>
              </div>

              <button
                  onClick={handleMarkAllAsRead}
                  disabled={unreadCount === 0 || markingAllAsRead}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition hover:bg-gray-50"
              >
                <CheckCheck size={17} />
                  {markingAllAsRead ? "Marking..." : "Mark all as read"}
              </button>
            </div>

        {/* Summary Card */}
            <div className="mb-7 rounded-xl border border-indigo-100 bg-indigo-50 p-5">
                <div className="flex items-center gap-4">

                  <div className="rounded-xl bg-white p-3 text-indigo-600 shadow-sm">
                    <Bell size={23} />
                  </div>

                  <div>
                      <p className="text-sm font-medium text-indigo-700">
                          Unread notifications
                      </p>

                      <h2 className="mt-1 text-2xl font-bold text-gray-900">
                          {unreadCount}
                      </h2>
                  </div>
                </div>
            </div>

      {/* Filters */}
            <div className="mb-5 flex items-center gap-2 border-b border-gray-200">
              {(["ALL", "UNREAD", "READ"] as NotificationFilter[]).map(
                  (filter) => (
                    <button
                      key={filter}
                      onClick={() => setActiveFilter(filter)}
                      className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
                      activeFilter === filter
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-gray-500 hover:text-gray-800"
                      }`}
                    >
                        {filter === "ALL"
                            ? "All"
                            : filter === "UNREAD"
                            ? "Unread"
                            : "Read"}
                    </button>
                  )
                )}
            </div>

        {/* Notification List */}
<div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
  {loading ? (
    <div className="py-16 text-center text-sm text-gray-500">
      Loading notifications...
    </div>
  ) : error ? (
    <div className="py-16 text-center text-sm text-red-500">
      {error}
    </div>
  ) : notifications.length === 0 ? (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 rounded-full bg-gray-100 p-4 text-gray-400">
        <Bell size={28} />
      </div>

      <h3 className="text-base font-semibold text-gray-800">
        No notifications found
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        You're all caught up! New updates will appear here.
      </p>
    </div>
  ) : (
    <div className="divide-y divide-gray-100">
      {notifications.map((notification) => {
        const NotificationIcon =
          notification.type === "COMMENT_ADDED"
            ? MessageSquare
            : notification.type === "STATUS_CHANGED"
              ? RefreshCw
              : notification.type === "DEPARTMENT_ASSIGNED" ||
                  notification.type === "DEPARTMENT_REASSIGNED"
                ? Building2
                : ClipboardList;

        return (
          <div
            key={notification.id}
            className={`flex items-start gap-4 p-5 transition hover:bg-gray-50 ${
              !notification.isRead ? "bg-indigo-50/50" : "bg-white"
            }`}
          >
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
              <NotificationIcon size={20} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-800">
                {notification.message}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                {new Date(notification.createdAt).toLocaleString()}
              </p>
            </div>

            {!notification.isRead && (
              <button
                disabled={updatingNotificationId === notification.id}
                onClick={() => handleMarkAsRead(notification.id)}
                className="shrink-0 rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                  Mark as read
              </button>
            )}
          </div>
        );
      })}
    </div>
  )}
</div>

    </div>
  );
}

export default Notifications;
