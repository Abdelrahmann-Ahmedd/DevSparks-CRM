export type StatusCategory = "Open" | "Won" | "Lost";

export type StatusCategoryNumber = 1 | 2 | 3;

export type StatusCategoryApiValue = StatusCategory | StatusCategoryNumber;

export interface StatusDto {
  id: number;
  name: string;
  isActive: boolean;
  category?: StatusCategoryApiValue;
}

export interface CreateStatusRequest {
  name: string;
  isActive: boolean;
  category: StatusCategoryNumber;
}

export interface UpdateStatusRequest {
  name: string;
  isActive: boolean;
  category: StatusCategoryNumber;
}

export interface StatusQueryParams {
  pageIndex?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
  isActive?: boolean;
  category?: StatusCategory;
}

export function normalizeStatusCategory(
  value?: StatusCategoryApiValue | string | null
): StatusCategory {
  if (value === "Won" || value === 2 || value === "2") return "Won";
  if (value === "Lost" || value === 3 || value === "3") return "Lost";
  return "Open";
}

export function toStatusCategoryNumber(
  category: StatusCategory
): StatusCategoryNumber {
  if (category === "Won") return 2;
  if (category === "Lost") return 3;
  return 1;
}