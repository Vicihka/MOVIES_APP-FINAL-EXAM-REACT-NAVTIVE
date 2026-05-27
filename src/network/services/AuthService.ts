import {
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  MessageResponse,
  RegisterRequest,
  ResetPasswordRequest,
  UpdatePasswordRequest,
  UpdateProfileRequest,
  UpdateProfileResponse,
  UploadProfilePhotoResponse,
} from "../models/Auth";
import { User } from "../models/User";

const Base_URL = "https://laravel-auth-api-opal.vercel.app/api/";

const jsonHeaders = {
  Accept: "application/json",
  "Content-Type": "application/json",
};

const parseJson = async <T>(response: Response): Promise<T> => {
  const text = await response.text();

  if (text.length === 0) {
    return {} as T;
  }

  return JSON.parse(text);
};

const apiRequest = async (url: string, options: RequestInit = {}) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (error) {
    console.log("network error", error);
    throw new Error("Network timeout. Please try again.");
  } finally {
    clearTimeout(timeout);
  }
};

export const register = async (
  request: RegisterRequest,
): Promise<LoginResponse> => {
  const response = await apiRequest(`${Base_URL}register`, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(request),
  });

  const data = await parseJson<LoginResponse>(response);
  console.log(data);
  return data;
};

export const login = async (request: LoginRequest): Promise<LoginResponse> => {
  const response = await apiRequest(`${Base_URL}login`, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(request),
  });

  const data = await parseJson<LoginResponse>(response);
  console.log(data);
  return data;
};

export const logout = async (token: string): Promise<MessageResponse> => {
  const response = await apiRequest(`${Base_URL}logout`, {
    method: "POST",
    headers: {
      ...jsonHeaders,
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJson<MessageResponse>(response);
  console.log(data);
  return data;
};

export const sendResetPasswordCode = async (
  request: ForgotPasswordRequest,
): Promise<MessageResponse> => {
  const response = await apiRequest(`${Base_URL}forgot-password/send-code`, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(request),
  });

  const data = await parseJson<MessageResponse>(response);
  console.log(data);
  return data;
};

export const resetPassword = async (
  request: ResetPasswordRequest,
): Promise<MessageResponse> => {
  const response = await apiRequest(`${Base_URL}forgot-password/reset`, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(request),
  });

  const data = await parseJson<MessageResponse>(response);
  console.log(data);
  return data;
};

export const getProfile = async (token: string): Promise<User> => {
  const response = await apiRequest(`${Base_URL}user`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJson<User>(response);
  console.log(data);
  return data;
};

export const updateProfile = async (
  token: string,
  request: UpdateProfileRequest,
): Promise<UpdateProfileResponse> => {
  const response = await apiRequest(`${Base_URL}user/profile`, {
    method: "PUT",
    headers: {
      ...jsonHeaders,
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  });

  const data = await parseJson<UpdateProfileResponse>(response);
  console.log(data);
  return data;
};

export const updatePassword = async (
  token: string,
  request: UpdatePasswordRequest,
): Promise<MessageResponse> => {
  const response = await apiRequest(`${Base_URL}user/password`, {
    method: "PUT",
    headers: {
      ...jsonHeaders,
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  });

  const data = await parseJson<MessageResponse>(response);
  console.log(data);
  return data;
};

export const uploadProfilePhoto = async (
  token: string,
  photoUri: string,
): Promise<UploadProfilePhotoResponse> => {
  const formData = new FormData();
  const fileName = photoUri.split("/").pop() ?? "profile.jpg";
  const fileType = fileName.split(".").pop() ?? "jpg";

  formData.append("photo", {
    uri: photoUri,
    name: fileName,
    type: `image/${fileType}`,
  } as unknown as Blob);

  const response = await apiRequest(`${Base_URL}user/profile-photo`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await parseJson<UploadProfilePhotoResponse>(response);
  console.log(data);
  return data;
};

export const sendRegistrationCode = async (
  token: string,
): Promise<MessageResponse> => {
  const response = await apiRequest(`${Base_URL}email/verify/send`, {
    method: "POST",
    headers: {
      ...jsonHeaders,
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJson<MessageResponse>(response);
  console.log(data);
  return data;
};

export const verifyRegistrationCode = async (
  token: string,
  code: string,
): Promise<MessageResponse> => {
  const response = await apiRequest(`${Base_URL}email/verify/check`, {
    method: "POST",
    headers: {
      ...jsonHeaders,
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ code }),
  });

  const data = await parseJson<MessageResponse>(response);
  console.log(data);
  return data;
};
