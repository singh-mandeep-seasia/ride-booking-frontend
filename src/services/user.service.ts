import api from "./api";
import { API_ENDPOINTS } from "@/constants";
import type { SavedAddress, User } from "@/types";

export const userService = {
  getProfile: () => api.get<User>(API_ENDPOINTS.USERS.PROFILE),

  updateProfile: (payload: Partial<User>) =>
    api.put<User>(API_ENDPOINTS.USERS.PROFILE, payload),

  uploadProfileImage: (file: File) => {
    const formData = new FormData();
    formData.append("image", file);
    return api.post<{ avatar_url?: string; image?: string }>(
      API_ENDPOINTS.USERS.PROFILE_IMAGE,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
  },

  getAddresses: () => api.get<SavedAddress[]>(API_ENDPOINTS.USERS.ADDRESSES),

  addAddress: (payload: Omit<SavedAddress, "id">) =>
    api.post<SavedAddress>(API_ENDPOINTS.USERS.ADDRESSES, payload),

  deleteAddress: (id: string | number) =>
    api.delete(API_ENDPOINTS.USERS.ADDRESS_DETAIL(id)),
};
