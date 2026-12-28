import type { Request, RequestsResponse } from "../types/request";

const API_BASE_URL = "http://localhost:3000";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// GET: Fetch requests

// GET: Fetch requests with server-side filtering, sorting and pagination
export const getRequests = async (
  page = 1,
  limit = 10,
  search = "",
  status = "ALL",
  priority = "ALL",
  sortOrder = "newest"
): Promise<RequestsResponse> => {

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    search,
    sortBy: "createdAt",
    order: sortOrder === "newest" ? "desc" : "asc",
  });

  if (status !== "ALL") {
    params.set("status", status);
  }

  if (priority !== "ALL") {
    params.set("priority", priority);
  }

  const response = await fetch(
    `${API_BASE_URL}/requests?${params.toString()}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch requests");
  }

  return data;
};


// POST: Create a request with idempotency protection
export const createRequest = async (
  requestData: {
    title: string;
    description: string;
    priority: "LOW" | "MEDIUM" | "HIGH";
  },
  idempotencyKey: string
) => {
  const response = await fetch(`${API_BASE_URL}/requests`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(requestData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create request");
  }

  return data;
};


// PATCH: Update request status
export const updateRequestStatus = async (
  requestId: number | string,
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED",
  reason?: string
) => {
  const response = await fetch(
    `${API_BASE_URL}/requests/${requestId}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, reason }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update request status");
  }

  return data;
};



//to make changes on dashboard
export const getDashboardSummary = async () => {
  const response = await fetch(`${API_BASE_URL}/dashboard/summary`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch dashboard summary");
  }

  return response.json();
};


// get Dashboard Activity
export const getDashboardActivity = async (range: string) => {
  const response = await fetch(
    `${API_BASE_URL}/dashboard/activity?range=${range}`,
    {
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch dashboard activity");
  }

  return response.json();
};

// to show data with id
export const getRequestById = async (requestId: string): Promise<Request> => {
  const response = await fetch(
    `${API_BASE_URL}/requests/${requestId}`,
    {
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch request details");
  }

  return response.json();
};


// requests with id history
export const getRequestHistory = async (requestId: string) => {
  const response = await fetch(
    `${API_BASE_URL}/requests/${requestId}/history`,
    {
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch request history");
  }

  return response.json();
};



// to comment integration with backend 

export const getRequestComments = async (requestId: string) => {
  const response = await fetch(
    `${API_BASE_URL}/requests/${requestId}/comments`,
    {
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch comments");
  }

  return response.json();
};

export const addRequestComment = async (
  requestId: string,
  message: string
) => {
  const response = await fetch(
    `${API_BASE_URL}/requests/${requestId}/comments`,
    {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to add comment");
  }

  return response.json();
};



// PATCH: Update request details
export const updateRequest = async (
  requestId: string,
  requestData: {
    title?: string;
    description?: string;
    priority?: "LOW" | "MEDIUM" | "HIGH";
  }
) => {
  const response = await fetch(
    `${API_BASE_URL}/requests/${requestId}`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(requestData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update request");
  }

  return data;
};


// PATCH: Assign or reassign a request to a department
export const assignDepartment = async (
  requestId: string,
  departmentId: string,
  reason?: string
) => {
  const response = await fetch(
    `${API_BASE_URL}/requests/${requestId}/department`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ departmentId, reason }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to assign department");
  }

  return data;
};