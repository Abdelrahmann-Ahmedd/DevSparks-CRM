import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  CallLogQueryParams,
  CreateCallLogRequest,
  UpdateCallLogRequest,
} from "../../Types/callLog";
import { useAuthStore } from "../Auth/useAuthStore";
import { LEAD_QUERY_KEY } from "../Leads/useLeads";
import {
  createCallLog,
  deleteCallLog,
  getCallLogs,
  updateCallLog,
} from "./callLogService";

export const CALL_LOG_QUERY_KEY = ["calllogs"] as const;

export function useCallLogs(params: CallLogQueryParams) {
  const userEmail = useAuthStore((state) => state.user?.email ?? "guest");
  const rolesKey = useAuthStore((state) => state.roles.join(","));

  return useQuery({
    queryKey: [...CALL_LOG_QUERY_KEY, userEmail, rolesKey, params],
    queryFn: () => getCallLogs(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateCallLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCallLogRequest) => createCallLog(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CALL_LOG_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEY });
    },
  });
}

export function useUpdateCallLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateCallLogRequest;
    }) => updateCallLog(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CALL_LOG_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEY });
    },
  });
}

export function useDeleteCallLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteCallLog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CALL_LOG_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEY });
    },
  });
}