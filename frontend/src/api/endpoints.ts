import api from "./client";

export const participantApi = {
  registerProfile: (data: unknown) => api.post("/participants/register-profile", data),
  getMe: () => api.get("/participants/me"),
  updateMe: (data: unknown) => api.put("/participants/me", data),
  submitForReview: () => api.post("/participants/me/submit-for-review"),
};

export const roleRequestApi = {
  create: (data: unknown) => api.post("/role-requests", data),
  createMultiple: (roles: string[]) =>
    Promise.all(roles.map(role => api.post("/role-requests", { requestedRole: role }))),
  getMe: () => api.get("/role-requests/me"),
};

export const evidenceApi = {
  upload: (file: File, documentType: string, role: string) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("documentType", documentType);
    formData.append("role", role);
    return api.post("/evidence", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getMe: () => api.get("/evidence/me"),
};

export const organizationApi = {
  create: (data: unknown) => api.post("/organizations", data),
  get: (id: string) => api.get(`/organizations/${id}`),
  addMember: (id: string, data: unknown) => api.post(`/organizations/${id}/members`, data),
};

export const gemstoneApi = {
  create: (data: unknown) => api.post("/gemstones", data),
  getMine: () => api.get("/gemstones/me"),
  getById: (id: string) => api.get(`/gemstones/${id}`),
};

export const adminApi = {
  getPendingParticipants: () => api.get("/admin/participants/pending"),
  getParticipant: (id: string) => api.get(`/admin/participants/${id}`),
  approveParticipant: (id: string, comment?: string) =>
    api.post(`/admin/participants/${id}/approve`, { comment }),
  rejectParticipant: (id: string, comment?: string) =>
    api.post(`/admin/participants/${id}/reject`, { comment }),
  requestInformation: (id: string, comment?: string) =>
    api.post(`/admin/participants/${id}/request-information`, { comment }),
  suspendParticipant: (id: string, comment?: string) =>
    api.post(`/admin/participants/${id}/suspend`, { comment }),
  getPendingRoleRequests: () => api.get("/admin/role-requests/pending"),
  approveRoleRequest: (id: string, comment?: string) =>
    api.post(`/admin/role-requests/${id}/approve`, { comment }),
  rejectRoleRequest: (id: string, comment?: string) =>
    api.post(`/admin/role-requests/${id}/reject`, { comment }),
  revokeRoleRequest: (id: string, comment?: string) =>
    api.post(`/admin/role-requests/${id}/revoke`, { comment }),
};
