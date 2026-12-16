import { apiRequest } from "./client";
import type {
  Employee,
  EmployeeQueryParams,
  EmployeeRequest,
  PageResponse,
} from "../types/employee";

export async function fetchEmployees({
  search = "",
  department = "",
  status = "",
  page = 0,
  size = 10,
  sortBy = "employeeId",
  sortDir = "asc",
}: EmployeeQueryParams = {}): Promise<PageResponse<Employee>> {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
  }
  if (department && department !== "ALL") {
    params.set("department", department);
  }
  if (status && status !== "ALL") {
    params.set("status", status);
  }

  params.set("page", String(page));
  params.set("size", String(size));
  params.set("sortBy", sortBy);
  params.set("sortDir", sortDir);

  return apiRequest<PageResponse<Employee>>(`/employees?${params.toString()}`);
}

export async function createEmployee(
  requestBody: EmployeeRequest
): Promise<Employee> {
  return apiRequest<Employee>("/employees", {
    method: "POST",
    body: JSON.stringify(requestBody),
  });
}

export async function updateEmployee(
  employeeId: string,
  requestBody: EmployeeRequest
): Promise<Employee> {
  return apiRequest<Employee>(
    `/employees/${encodeURIComponent(employeeId)}`,
    {
      method: "PUT",
      body: JSON.stringify(requestBody),
    }
  );
}

export async function deactivateEmployee(employee: Employee): Promise<Employee> {
  return updateEmployee(employee.employeeId, {
    employeeId: employee.employeeId,
    firstName: employee.firstName,
    lastName: employee.lastName,
    email: employee.email,
    department: employee.department,
    dateOfJoining: employee.dateOfJoining,
    status: "INACTIVE",
  });
}
