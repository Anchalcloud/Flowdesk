import { API_BASE_URL } from "../config/api";
import type { Department , CreateDepartmentData } from "../types/department";

export const getDepartments = async (
  token: string
): Promise<Department[]> => {
  const response = await fetch(`${API_BASE_URL}/departments`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch departments");
  }

  return data;
};

export const createDepartment = async (
  department: CreateDepartmentData,
  token: string
): Promise<Department> => {
  const response = await fetch(`${API_BASE_URL}/departments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(department),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create department");
  }

  return data;
};