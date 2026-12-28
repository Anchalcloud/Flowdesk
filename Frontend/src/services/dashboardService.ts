
const API_BASE_URL = "http://localhost:3000";

export interface DashboardSummary {
  totalRequests: number;

  byStatus: {
    OPEN: number;
    IN_PROGRESS: number;
    RESOLVED: number;
  };

  byPriority: {
    LOW: number;
    MEDIUM: number;
    HIGH: number;
  };

  byDepartment?: {
    department: string;
    totalRequests: number;
    OPEN: number;
    IN_PROGRESS: number;
    RESOLVED: number;
  }[];

  unassignedRequests?: {
    totalRequests: number;
    OPEN: number;
    IN_PROGRESS: number;
    RESOLVED: number;
  };

  departmentWorkload?: {
    department: string;
    openRequests: number;
    inProgressRequests: number;
    pendingRequests: number;
  }[];

  overdueRequests?: number;

  overdueByPriority?: {
    HIGH: number;
    MEDIUM: number;
    LOW: number;
  };

  overdueByDepartment?: {
    departmentId: string | null;
    overdueRequests: number;
  }[];
}

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE_URL}/dashboard/summary`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch dashboard summary");
  }

  return response.json();
};
