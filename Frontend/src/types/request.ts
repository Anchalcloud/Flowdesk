export type RequestStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";

export interface Request {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: RequestStatus;
  createdById: string;
  departmentId: string | null;
  dueDate: string | null;
  createdAt: string;
}

export interface RequestsResponse {
  data: Request[];
  meta: {
    page: number;
    limit: number;
    totalPages: number;
    totalRecords: number;
  };
}