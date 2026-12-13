import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiRequest } from "../../Shared/Api/apiClient";
import type { PaginatedResponse } from "../../Types/pagination";
import type {
  CreateStatusRequest,
  StatusDto,
  StatusQueryParams,
  UpdateStatusRequest,
} from "../../Types/status";
import { useAuthStore } from "../Auth/useAuthStore";

export const STATUS_QUERY_KEY = ["statuses"] as const;

function buildStatusQueryString(params: StatusQueryParams): string {
  const searchParams = new URLSearchParams();

  if (params.pageIndex !== undefined) {
    searchParams.set("pageIndex", String(params.pageIndex));
  }
  if (params.pageSize !== undefined) {
    searchParams.set("pageSize", String(params.pageSize));
  }
  if (params.search && params.search.trim().length > 0) {
    searchParams.set("search", params.search.trim());
  }
  if (params.sort && params.sort.trim().length > 0) {
    searchParams.set("sort", params.sort.trim());
  }
  if (params.isActive !== undefined) {
    searchParams.set("isActive", String(params.isActive));
  }
  if (params.category) {
    searchParams.set("category", params.category);
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export function getStatuses(
  params: StatusQueryParams
): Promise<PaginatedResponse<StatusDto>> {
  return apiRequest<PaginatedResponse<StatusDto>>(
    `/status${buildStatusQueryString(params)}`,
    { method: "GET" }
  );
}

export function createStatus(payload: CreateStatusRequest): Promise<StatusDto> {
  return apiRequest<StatusDto>("/status", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateStatus(
  id: number,
  payload: UpdateStatusRequest
): Promise<StatusDto> {
  return apiRequest<StatusDto>(`/status/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteStatus(id: number): Promise<boolean> {
  return apiRequest<boolean>(`/status/${id}`, {
    method: "DELETE",
  });
}

export function useStatuses(params: StatusQueryParams) {
  const userEmail = useAuthStore((state) => state.user?.email ?? "guest");
  const rolesKey = useAuthStore((state) => state.roles.join(","));

  return useQuery({
    queryKey: [...STATUS_QUERY_KEY, userEmail, rolesKey, params],
    queryFn: () => getStatuses(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateStatusRequest) => createStatus(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STATUS_QUERY_KEY });
    },
  });
}

export function useUpdateStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateStatusRequest;
    }) => updateStatus(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STATUS_QUERY_KEY });
    },
  });
}

export function useDeleteStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STATUS_QUERY_KEY });
    },
  });
}