export interface RegisterRequest {
  phoneNumber: string;
  faceImageBase64: string;
  /** 128-d face vector from browser face-api (preferred). */
  faceEmbedding?: number[];
}

export interface LoginRequest {
  phoneNumber: string;
  faceImageBase64: string;
  faceEmbedding?: number[];
}

export interface AuthResponse {
  token: string;
  message?: string;
}

export interface ApiError {
  message: string;
}
