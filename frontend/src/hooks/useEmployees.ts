import { useCallback, useEffect, useRef, useState } from "react";
import {
  createEmployee,
  deactivateEmployee,
  fetchEmployees,
  updateEmployee,
} from "../api/employeesApi";
import type { ApiError } from "../api/client";
import type {
  Employee,
  EmployeeQueryParams,
  EmployeeRequest,
} from "../types/employee";

interface UseEmployeesOptions extends EmployeeQueryParams {
  enabled?: boolean;
  onNotify?: (type: "success" | "error", text: string) => void;
}

export function useEmployees({
  enabled = true,
  search = "",
  department = "ALL",
  status = "ALL",
  page = 0,
  size = 10,
  sortBy = "employeeId",
  sortDir = "asc",
  onNotify,
}: UseEmployeesOptions) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const requestSeqRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const executeFetch = useCallback(async () => {
    if (!enabled) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const seq = ++requestSeqRef.current;
    setLoading(true);
    setError("");

    try {
      const data = await fetchEmployees({
        search,
        department,
        status,
        page,
        size,
        sortBy,
        sortDir,
      });

      if (controller.signal.aborted || seq !== requestSeqRef.current) {
        return;
      }

      setEmployees(Array.isArray(data?.content) ? data.content : []);
      setTotalElements(data?.totalElements ?? 0);
      setTotalPages(data?.totalPages ?? 0);
    } catch (err) {
      if (controller.signal.aborted || seq !== requestSeqRef.current) {
        return;
      }
      const apiErr = err as ApiError;
      setError(apiErr.message || "Unable to load employees.");
      setEmployees([]);
    } finally {
      if (!controller.signal.aborted && seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [enabled, search, department, status, page, size, sortBy, sortDir]);

  useEffect(() => {
    if (!enabled) {
      abortControllerRef.current?.abort();
      return;
    }

    executeFetch();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [enabled, executeFetch]);

  const reload = useCallback(() => {
    return executeFetch();
  }, [executeFetch]);

  const handleCreate = async (payload: EmployeeRequest) => {
    setSaving(true);
    try {
      const created = await createEmployee(payload);
      await executeFetch();
      onNotify?.("success", `Employee ${created.employeeId} added successfully.`);
      return { ok: true as const };
    } catch (err) {
      const apiErr = err as ApiError;
      const msg = apiErr.message || "Failed to create employee.";
      onNotify?.("error", msg);
      return {
        ok: false as const,
        message: msg,
        fieldErrors: apiErr.fieldErrors || {},
      };
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (
    targetEmployeeId: string,
    payload: EmployeeRequest
  ) => {
    setSaving(true);
    try {
      const updated = await updateEmployee(targetEmployeeId, payload);
      await executeFetch();
      onNotify?.("success", `Employee ${updated.employeeId} updated successfully.`);
      return { ok: true as const };
    } catch (err) {
      const apiErr = err as ApiError;
      const msg = apiErr.message || "Failed to update employee.";
      onNotify?.("error", msg);
      return {
        ok: false as const,
        message: msg,
        fieldErrors: apiErr.fieldErrors || {},
      };
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (employee: Employee) => {
    setSaving(true);
    try {
      await deactivateEmployee(employee);
      await executeFetch();
      onNotify?.(
        "success",
        `Employee ${employee.employeeId} marked as INACTIVE.`
      );
      return { ok: true as const };
    } catch (err) {
      const apiErr = err as ApiError;
      const msg = apiErr.message || "Failed to deactivate employee.";
      onNotify?.("error", msg);
      return { ok: false as const, message: msg };
    } finally {
      setSaving(false);
    }
  };

  return {
    employees,
    totalElements,
    totalPages,
    loading,
    saving,
    error,
    reload,
    handleCreate,
    handleUpdate,
    handleDeactivate,
  };
}
