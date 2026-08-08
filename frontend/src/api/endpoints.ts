import api from "./client";

export const participantApi = {
  registerProfile: (data: unknown) => api.post("/participants/register-profile", data),
  getMe: () => api.get("/participants/me"),
  updateMe: (data: unknown) => api.put("/participants/me", data),
  submitForReview: () => api.post("/participants/me/submit-for-review"),
  attachWallet: (walletAddress: string) => api.post("/participants/me/wallet", { walletAddress }),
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
  getAll: () => api.get("/gemstones"),
  getById: (id: string) => api.get(`/gemstones/${id}`),
  listForSale: (id: string, data: { priceAmount: number; priceCurrency?: string }) =>
    api.patch(`/gemstones/${id}/list`, data),
  initiateTransfer: (id: string, traderEmail: string) =>
    api.post(`/gemstones/${id}/transfer-initiate`, { traderEmail }),
  cancelTransfer: (id: string) =>
    api.post(`/gemstones/${id}/transfer-cancel`),
  confirmTransfer: (id: string) =>
    api.post(`/gemstones/${id}/transfer-confirm`),
};

export const messageApi = {
  send: (data: { gemstoneId?: string; receiverEmail?: string; receiverRole?: string; senderRole?: string; content: string; offerAmount?: number; offerCurrency?: string }) =>
    api.post("/messages", data),
  getAll: () =>
    api.get("/messages"),
  markRead: (id: string) =>
    api.patch(`/messages/${id}/read`),
  acceptOffer: (id: string) =>
    api.post(`/messages/${id}/accept-offer`),
  declineOffer: (id: string) =>
    api.post(`/messages/${id}/decline-offer`),
};

export const adminApi = {
  getPendingParticipants: () => api.get("/admin/participants/pending"),
  getAllParticipants: () => api.get("/admin/participants/all"),
  getParticipant: (id: string) => api.get(`/admin/participants/${id}`),
  approveParticipant: (id: string, comment?: string) =>
    api.post(`/admin/participants/${id}/approve`, { comment }),
  rejectParticipant: (id: string, comment?: string) =>
    api.post(`/admin/participants/${id}/reject`, { comment }),
  requestInformation: (id: string, comment?: string) =>
    api.post(`/admin/participants/${id}/request-information`, { comment }),
  suspendParticipant: (id: string, comment?: string) =>
    api.post(`/admin/participants/${id}/suspend`, { comment }),
  fundParticipantGas: (id: string) =>
    api.post(`/admin/participants/${id}/fund-gas`),
  getPendingRoleRequests: () => api.get("/admin/role-requests/pending"),
  approveRoleRequest: (id: string, comment?: string) =>
    api.post(`/admin/role-requests/${id}/approve`, { comment }),
  rejectRoleRequest: (id: string, comment?: string) =>
    api.post(`/admin/role-requests/${id}/reject`, { comment }),
  revokeRoleRequest: (id: string, comment?: string) =>
    api.post(`/admin/role-requests/${id}/revoke`, { comment }),
};
