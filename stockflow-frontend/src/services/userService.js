import api from "./api";

export const getUsers = async (
  page = 0,
  size = 10,
  sortBy = "id",
  direction = "asc"
) => {
  const response = await api.get("/api/users", {
    params: {
      page,
      size,
      sortBy,
      direction,
    },
  });

  return response.data;
};

export const getUserById = async (id) => {
  const response = await api.get(`/api/users/${id}`);
  return response.data;
};

export const searchUsers = async (
  keyword,
  page = 0,
  size = 10
) => {
  const response = await api.get("/api/users/search", {
    params: {
      keyword,
      page,
      size,
    },
  });

  return response.data;
};

export const getProfile = async () => {
  const response = await api.get("/api/users/profile");
  return response.data;
};

export const createUser = async (userData) => {
  const response = await api.post(
    "/api/users",
    userData
  );

  return response.data;
};

export const disableUser = async (id) => {
  await api.patch(`/api/users/${id}/disable`);
};

export const enableUser = async (id) => {
  await api.patch(`/api/users/${id}/enable`);
};