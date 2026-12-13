import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import type {
    CreateInterestRequest,
    InterestQueryParams,
    UpdateInterestRequest,
} from "../../Types/interest";
import {
    createInterest,
    deleteInterest,
    getInterests,
    updateInterest,
} from "./interestService";

export const INTEREST_QUERY_KEY = ["interests"] as const;

export function useInterests(params: InterestQueryParams) {
    return useQuery({
    queryKey: [...INTEREST_QUERY_KEY, params],
    queryFn: () => getInterests(params),
    placeholderData: keepPreviousData,
    });
}

export function useCreateInterest() {
    const queryClient = useQueryClient();

    return useMutation({
    mutationFn: (payload: CreateInterestRequest) => createInterest(payload),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: INTEREST_QUERY_KEY });
    },
    });
}

export function useUpdateInterest() {
    const queryClient = useQueryClient();

    return useMutation({
    mutationFn: ({
        id,
        payload,
    }: {
        id: number;
        payload: UpdateInterestRequest;
    }) => updateInterest(id, payload),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: INTEREST_QUERY_KEY });
    },
    });
}

export function useDeleteInterest() {
    const queryClient = useQueryClient();

    return useMutation({
    mutationFn: (id: number) => deleteInterest(id),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: INTEREST_QUERY_KEY });
    },
    });
}