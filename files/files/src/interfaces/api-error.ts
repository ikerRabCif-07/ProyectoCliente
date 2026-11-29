export interface ApiError {
  status?: number;
  statusCode?: number;
  error?: string;
  message?: string | string[];
}
