import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  RegisterSalespersonPayload,
  UpdateSalespersonRequest,
} from "../../Types/salesperson";
import {
  deleteSalesperson,
  getSalespersons,
  registerSalesperson,
  updateSalesperson,
} from "./salespersonService";

export const SALESPERSONS_QUERY_KEY = ["salespersons"] as const;

export function useSalespersons(onlyActive = false) {
  return useQuery({
    queryKey: [...SALESPERSONS_QUERY_KEY, { onlyActive }],
    queryFn: () => getSalespersons(onlyActive),
  });
}

export function useRegisterSalesperson() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegisterSalespersonPayload) =>
      registerSalesperson(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALESPERSONS_QUERY_KEY });
    },
  });
}

export function useUpdateSalesperson() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateSalespersonRequest;
    }) => updateSalesperson(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALESPERSONS_QUERY_KEY });
    },
  });
}

export function useDeleteSalesperson() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSalesperson(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALESPERSONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}