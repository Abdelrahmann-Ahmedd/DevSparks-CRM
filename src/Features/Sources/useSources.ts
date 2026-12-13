import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import type {
    CreateSourceRequest,
    SourceQueryParams,
    UpdateSourceRequest,
} from "../../Types/source";
import {
    createSource,
    deleteSource,
    getSources,
    updateSource,
} from "./sourceService";

export const sourceKeys = {
    all: ["sources"] as const,
    lists: () => [...sourceKeys.all, "list"] as const,
    list: (params?: SourceQueryParams) => [...sourceKeys.lists(), params] as const,
};

export function useSources(params?: SourceQueryParams) {
    return useQuery({
        queryKey: sourceKeys.list(params),
        queryFn: () => getSources(params),
        placeholderData: keepPreviousData,
    });
}

export function useCreateSource() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateSourceRequest) => createSource(payload),
        onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: sourceKeys.lists() });
        },
    });
}

export function useUpdateSource() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
        id,
        payload,
        }: {
        id: number;
        payload: UpdateSourceRequest;
        }) => updateSource(id, payload),
        onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: sourceKeys.lists() });
        },
    });
}

export function useDeleteSource() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => deleteSource(id),
        onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: sourceKeys.lists() });
        },
    });
}