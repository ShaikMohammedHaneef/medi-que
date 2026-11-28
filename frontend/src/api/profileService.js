import axiosInstance from "./axiosInstance";

export const getProfile = (role) => {
    return axiosInstance.get(`/${role}/profile`);
};

export const updateProfile = (role, profileData) => {
    return axiosInstance.put(`/${role}/profile`, profileData);
};

export const changePassword = (passwordData) => {
    return axiosInstance.patch("/auth/change-password", passwordData);
};