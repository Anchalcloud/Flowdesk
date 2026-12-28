
const API_BASE_URL = "http://localhost:3000";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// GET: Fetch all users
export const getAllUsers = async () => {
  const response = await fetch(`${API_BASE_URL}/user`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch users");
  }

  return data;
};

// GET: Fetch user details
export const getUserById = async (userId: string) => {
  const response = await fetch(`${API_BASE_URL}/user/${userId}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch user details");
  }

  return data;
};

// PATCH: Change user role
export const changeUserRole = async (
  userId: string,
  role: "ADMIN" | "EMPLOYEE"
) => {
  const response = await fetch(`${API_BASE_URL}/user/${userId}/role`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ role }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to change user role");
  }

  return data;
};

// PATCH: Activate or deactivate user
export const updateUserStatus = async (
  userId: string,
  isActive: boolean
) => {
  const response = await fetch(`${API_BASE_URL}/user/${userId}/status`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ isActive }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update user status");
  }

  return data;
};
