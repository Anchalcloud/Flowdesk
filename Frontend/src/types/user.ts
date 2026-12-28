export type UserRole = "ADMIN" | "EMPLOYEE";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  canManageRoles: boolean;
}

export interface UserDetails extends User {
  _count: {
    requests: number;
  };
  requestStats: {
    OPEN: number;
    IN_PROGRESS: number;
    RESOLVED: number;
  };
}