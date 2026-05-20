export interface RegisterRequest {
  phoneNumber: string;
  faceImageBase64: string;
}

export interface LoginRequest {
  phoneNumber: string;
  faceImageBase64: string;
}

export interface AuthResponse {
  token: string;
  message?: string;
}

export interface ApiError {
  message: string;
}
