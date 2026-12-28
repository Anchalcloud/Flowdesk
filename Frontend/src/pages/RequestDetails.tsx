
import { ArrowLeft, CalendarDays, Clock3, UserRound } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
  updateRequestStatus,
  getRequestById,
  getRequestHistory,
  getRequestComments,
  addRequestComment,
  updateRequest,
} from "../services/requestsService";
import type { RequestStatus } from "../types/request";

function RequestDetails() {
  
  const { role } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [request, setRequest] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM" as "LOW" | "MEDIUM" | "HIGH",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentStatus, setCurrentStatus] = useState<RequestStatus>("OPEN");

  const [resolutionReason, setResolutionReason] = useState("");

  const [statusHistory, setStatusHistory] = useState<
    {
      id: string;
      oldStatus: string;
      newStatus: string;
      reason: string | null;
      requestId: string;
      changedById: string;
      createdAt: string;
      changedBy: {
        id: string;
        name: string;
        role: string;
      };
    }[]
  >([]);

  const [commentText, setCommentText] = useState("");

  const [comments, setComments] = useState<
    {
      id: string;
      message: string;
      requestId: string;
      userId: string;
      createdAt: string;
      user: {
        id: string;
        name: string;
        role: string;
      };
    }[]
  >([]);

  // Fetch request details
  useEffect(() => {
    const fetchRequest = async () => {
      if (!id) {
        setError("Request ID not found.");
        setLoading(false);
        return;
      }

      try {
        const result = await getRequestById(id);
        setRequest(result);
        setCurrentStatus(result.status);
      } catch (error) {
        console.error("Failed to fetch request:", error);
        setError("Failed to load request details.");
      } finally {
        setLoading(false);
      }
    };

    fetchRequest();
  }, [id]);

  // Fetch comments
  useEffect(() => {
    const fetchComments = async () => {
      if (!id) return;

      try {
        const result = await getRequestComments(id);
        setComments(result);
      } catch (error) {
        console.error("Failed to fetch comments:", error);
      }
    };

    fetchComments();
  }, [id]);

  // Fetch status history
  useEffect(() => {
    const fetchRequestHistory = async () => {
      if (!id) return;

      try {
        const result = await getRequestHistory(id);
        setStatusHistory(result);
      } catch (error) {
        console.error("Failed to fetch request history:", error);
      }
    };

    fetchRequestHistory();
  }, [id]);

  // Post a comment
  const handlePostComment = async () => {
    if (!commentText.trim() || !id) return;

    try {
      const newComment = await addRequestComment(
        id,
        commentText.trim()
      );

      setComments((prevComments) => [
        ...prevComments,
        newComment,
      ]);

      setCommentText("");
    } catch (error) {
      console.error("Failed to post comment:", error);
      alert("Failed to post comment.");
    }
  };

  // Update request details
  const handleSaveEdit = async () => {
    if (!id) return;

    if (!editForm.title.trim() || !editForm.description.trim()) {
      alert("Title and description are required.");
      return;
    }

    try {
      const updatedRequest = await updateRequest(id, {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        priority: editForm.priority,
      });

      setRequest(updatedRequest);
      setIsEditing(false);

      alert("Request updated successfully!");
    } catch (error) {
      console.error("Failed to update request:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to update request."
      );
    }
  };

  // Update request status
  const handleSaveStatus = async () => {
    if (!request) return;

    if (
      currentStatus === "RESOLVED" &&
      !resolutionReason.trim()
    ) {
      alert("Please provide a resolution reason.");
      return;
    }

    if (currentStatus === request.status) {
      alert("Please select a different status.");
      return;
    }

    try {
      await updateRequestStatus(
        request.id,
        currentStatus,
        currentStatus === "RESOLVED"
          ? resolutionReason.trim()
          : ""
      );

      // Refresh request details after status update
      const updatedRequest = await getRequestById(request.id);
      setRequest(updatedRequest);
      setCurrentStatus(updatedRequest.status);

      // Refresh status history
      const updatedHistory = await getRequestHistory(request.id);
      setStatusHistory(updatedHistory);

      setResolutionReason("");

      alert("Status updated successfully!");
    } catch (error) {
      console.error("Status update failed:", error);
      alert("Failed to update status. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-gray-500">
        Loading request details...
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="p-6">
        <p className="text-red-500">
          {error || "Request not found."}
        </p>

        <button
          onClick={() => navigate("/requests")}
          className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 text-white hover:bg-indigo-600"
        >
          Back to Requests
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* Page Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/requests")}
          className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 hover:bg-gray-50"
        >
          <ArrowLeft size={18} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Request Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View and manage your request
          </p>
        </div>
      </div>

      {/* Request Information Grid */}
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Main Content */}
        <div className="min-w-0 space-y-6 lg:col-span-2">

          {/* Request Details Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <span className="break-all text-sm font-medium text-indigo-600">
                {request.id}
              </span>

              <div className="flex flex-wrap items-center gap-2">

                {request.status === "OPEN" && (
                  <button
                    onClick={() => {
                      setEditForm({
                        title: request.title,
                        description: request.description,
                        priority: request.priority,
                      });

                      setIsEditing(true);
                    }}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-100"
                  >
                    Edit Request
                  </button>
                )}

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                  {request.status.replace("_", " ")}
                </span>

                <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
                  {request.priority} PRIORITY
                </span>
              </div>
            </div>

            {/* Edit Request Form */}
            {isEditing ? (
              <div className="space-y-4">

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Request Title
                  </label>

                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        title: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Description
                  </label>

                  <textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        description: e.target.value,
                      })
                    }
                    rows={4}
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Priority
                  </label>

                  <select
                    value={editForm.priority}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        priority: e.target.value as
                          | "LOW"
                          | "MEDIUM"
                          | "HIGH",
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleSaveEdit}
                    className="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-600"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="break-words text-xl font-semibold text-gray-900">
                  {request.title}
                </h2>

                <p className="mt-4 break-words text-sm leading-6 text-gray-600">
                  {request.description}
                </p>
              </>
            )}

          {/* Status Management */}
          {role === "ADMIN" && (
            <div className="mt-6 border-t border-gray-100 pt-5">

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Update Status
              </label>

              <select
                value={currentStatus}
                onChange={(e) =>
                    setCurrentStatus(e.target.value as RequestStatus)
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >

                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
              </select>

              {currentStatus !== request.status &&
                  (currentStatus === "RESOLVED" ||
                    (request.status === "RESOLVED" && currentStatus === "OPEN")) && (
                        <div className="mt-4">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                              {currentStatus === "RESOLVED"
                                ? "Resolution Reason"
                                : "Reopening Reason"}
                            </label>

                            <textarea
                              value={resolutionReason}
                              onChange={(e) => setResolutionReason(e.target.value)}
                              placeholder="Explain the reason..."
                              rows={3}
                              className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>
              )}

        
                <div className="mt-4 flex justify-end">
                  <button
                      onClick={handleSaveStatus}
                      className="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-600"
                  >
                        Save Status
                  </button>
                </div>
              
              </div>
            )}
          </div>
        
              
          {/* Status History */}
          <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-semibold text-gray-900">
              Status History
            </h2>

            <div className="mt-6 flex min-w-0 gap-3">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <Clock3 size={18} />
              </div>

              <div className="min-w-0 flex-1 space-y-4">

                {statusHistory.length > 0 ? (
                  statusHistory.map((item) => (
                    <div
                      key={item.id}
                      className="min-w-0 break-words"
                    >
                      <p className="font-medium text-gray-800">
                        {item.oldStatus.replace("_", " ")} →{" "}
                        {item.newStatus.replace("_", " ")}
                      </p>

                      <p className="break-words text-sm text-gray-500">
                        {item.reason || "No reason provided"}
                      </p>

                      <p className="break-words text-xs text-gray-400">
                        By {item.changedBy?.name ?? "Unknown"} ·{" "}
                        {new Date(item.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    No status changes recorded yet.
                  </p>
                )}

              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Details */}
        <div className="self-start rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

          <h2 className="text-lg font-semibold text-gray-900">
            Request Information
          </h2>

          <div className="mt-6 space-y-5">

            <div className="flex items-start gap-3">
              <UserRound size={18} className="shrink-0 text-gray-400" />

              <div className="min-w-0">
                <p className="text-xs text-gray-500">
                  Created By
                </p>

                <p className="mt-1 break-words text-sm font-medium text-gray-800">
                  {request.createdBy?.name ?? "User"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays size={18} className="shrink-0 text-gray-400" />

              <div>
                <p className="text-xs text-gray-500">
                  Created Date
                </p>

                <p className="mt-1 text-sm font-medium text-gray-800">
                  {new Date(request.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Comments */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-semibold text-gray-900">
          Comments
        </h2>

        <div className="mt-5 space-y-3">

          {/* Add Comment */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">

            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              rows={3}
              className="w-full min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />

            <button
              onClick={handlePostComment}
              className="shrink-0 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-600"
            >
              Post Comment
            </button>
          </div>

          {/* Posted Comments */}
          {comments.length > 0 && (
            <div className="mt-6 space-y-4 border-t border-gray-100 pt-5">

              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="flex min-w-0 gap-3"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-600">
                    A
                  </div>

                  <div className="min-w-0 flex-1">

                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <p className="text-sm font-semibold text-gray-800">
                        {comment.user?.name ?? "Unknown User"}
                      </p>

                      <p className="text-xs text-gray-400">
                        {new Date(comment.createdAt).toLocaleString("en-IN")}
                      </p>

                    </div>

                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                      {comment.message}
                    </p>

                  </div>
                </div>
              ))}

            </div>
          )}

        </div>
      </div>
    </div>
  

  );
}


export default RequestDetails;
