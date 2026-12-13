export interface SalespersonDto {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface UpdateSalespersonRequest {
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  isActive: boolean;
}
export interface RegisterSalespersonPayload {
  displayName: string;
  email: string;
  phoneNumber: string;
  password: string;
}

export interface RegisterSalespersonResponse {
  email: string;
  displayName: string;
  token?: string;
}