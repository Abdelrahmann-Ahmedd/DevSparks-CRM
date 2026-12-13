import { apiRequest } from "../../Shared/Api/apiClient";
import type {
  RegisterSalespersonPayload,
  RegisterSalespersonResponse,
  SalespersonDto,
  UpdateSalespersonRequest,
} from "../../Types/salesperson";

export function getSalespersons(onlyActive = false): Promise<SalespersonDto[]> {
  const query = onlyActive ? "?onlyActive=true" : "";
  return apiRequest<SalespersonDto[]>(`/Account/Salespersons${query}`, {
    method: "GET",
  });
}

export function registerSalesperson(
  payload: RegisterSalespersonPayload
): Promise<RegisterSalespersonResponse> {
  return apiRequest<RegisterSalespersonResponse>("/Account/Register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSalesperson(
  id: string,
  payload: UpdateSalespersonRequest
): Promise<SalespersonDto> {
  return apiRequest<SalespersonDto>(`/Account/Salespersons/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteSalesperson(id: string): Promise<void> {
  return apiRequest<void>(`/Account/Salespersons/${id}`, {
    method: "DELETE",
  });
}