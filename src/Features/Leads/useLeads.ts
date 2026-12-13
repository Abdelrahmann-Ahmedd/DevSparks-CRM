import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  CreateLeadRequest,
  LeadQueryParams,
  UpdateLeadRequest,
} from "../../Types/lead";
import { useAuthStore } from "../Auth/useAuthStore";
import {
  createLead,
  deleteLead,
  getLeads,
  updateLead,
} from "./leadService";

export const LEAD_QUERY_KEY = ["leads"] as const;

export function useLeads(params: LeadQueryParams) {
  const userEmail = useAuthStore((state) => state.user?.email ?? "guest");
  const rolesKey = useAuthStore((state) => state.roles.join(","));

  return useQuery({
    queryKey: [...LEAD_QUERY_KEY, userEmail, rolesKey, params],
    queryFn: () => getLeads(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLeadRequest) => createLead(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEY });
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateLeadRequest;
    }) => updateLead(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEY });
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteLead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEY });
    },
  });
}