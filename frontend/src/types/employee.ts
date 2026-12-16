export type EmployeeStatus = "ACTIVE" | "INACTIVE";

export type SortDirection = "asc" | "desc";

export type EmployeeSortField =
  | "employeeId"
  | "fullName"
  | "email"
  | "department"
  | "dateOfJoining"
  | "status";

export interface Employee {
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  department: string;
  dateOfJoining: string;
  status: EmployeeStatus | string;
}

export interface EmployeeRequest {
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  dateOfJoining: string;
  status: EmployeeStatus;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number?: number;
  size?: number;
}

export interface EmployeeQueryParams {
  search?: string;
  department?: string;
  status?: string;
  page?: number;
  size?: number;
  sortBy?: EmployeeSortField;
  sortDir?: SortDirection;
}

export interface ToastMessage {
  id: string;
  type: "success" | "error";
  text: string;
}

export interface LoginCredentials {
  usernameOrEmail: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}
