import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  CreateLostReasonRequest,
  LostReasonQueryParams,
  UpdateLostReasonRequest,
} from "../../Types/lostReason";
import {
  createLostReason,
  deleteLostReason,
  getLostReasons,
  updateLostReason,
} from "./lostReasonService";

export const LOST_REASON_QUERY_KEY = ["lostReasons"] as const;

export function useLostReasons(params: LostReasonQueryParams) {
  return useQuery({
    queryKey: [...LOST_REASON_QUERY_KEY, params],
    queryFn: () => getLostReasons(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateLostReason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLostReasonRequest) => createLostReason(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LOST_REASON_QUERY_KEY });
    },
  });
}

export function useUpdateLostReason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateLostReasonRequest;
    }) => updateLostReason(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LOST_REASON_QUERY_KEY });
    },
  });
}

export function useDeleteLostReason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteLostReason(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LOST_REASON_QUERY_KEY });
    },
  });
}