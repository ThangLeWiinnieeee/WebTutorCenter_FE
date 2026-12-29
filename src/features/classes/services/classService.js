import API_ENDPOINTS from "@/constants/apiEndpoints";
import axiosInstance from "@/services/axiosInstance";

const classService = {
  quote: (payload) => axiosInstance.post(API_ENDPOINTS.CLASSES.QUOTE, payload),
  create: (payload) => axiosInstance.post(API_ENDPOINTS.CLASSES.CREATE, payload),
  update: (id, payload) => axiosInstance.put(API_ENDPOINTS.CLASSES.UPDATE(id), payload),
  remove: (id) => axiosInstance.delete(API_ENDPOINTS.CLASSES.DELETE(id)),
  list: (params) => axiosInstance.get(API_ENDPOINTS.CLASSES.LIST, { params }),
  subjects: () => axiosInstance.get(API_ENDPOINTS.CLASSES.SUBJECTS),
  pricingConfig: () => axiosInstance.get(API_ENDPOINTS.CLASSES.PRICING_CONFIG),
  detail: (id) => axiosInstance.get(API_ENDPOINTS.CLASSES.DETAIL(id)),
  mine: (params) => axiosInstance.get(API_ENDPOINTS.CLASSES.MINE, { params }),
  feed: (params) => axiosInstance.get(API_ENDPOINTS.CLASSES.FEED, { params }),
  myPosts: (params) => axiosInstance.get(API_ENDPOINTS.CLASSES.MY_POSTS, { params }),
  apply: (id) => axiosInstance.post(API_ENDPOINTS.CLASSES.APPLY(id)),
  getApplicants: (id) => axiosInstance.get(API_ENDPOINTS.CLASSES.APPLICANTS(id)),
  selectApplicant: (id, applicationId) =>
    axiosInstance.post(API_ENDPOINTS.CLASSES.SELECT_APPLICANT(id, applicationId)),
  cancelApplication: (id, reason) =>
    axiosInstance.post(API_ENDPOINTS.CLASSES.CANCEL_APPLICATION(id), { reason }),
  completeClass: (id, reason) => axiosInstance.post(API_ENDPOINTS.CLASSES.COMPLETE(id), { reason }),
  validatePromo: (code, amount) => axiosInstance.post(API_ENDPOINTS.PROMOS.VALIDATE, { code, amount }),
  // Mời gia sư trực tiếp
  createInvite: (payload) => axiosInstance.post(API_ENDPOINTS.CLASSES.INVITE, payload),
  getInvitations: (params) => axiosInstance.get(API_ENDPOINTS.CLASSES.INVITATIONS, { params }),
  acceptInvitation: (applicationId) =>
    axiosInstance.post(API_ENDPOINTS.CLASSES.INVITATION_ACCEPT(applicationId)),
  declineInvitation: (applicationId, reason) =>
    axiosInstance.post(API_ENDPOINTS.CLASSES.INVITATION_DECLINE(applicationId), { reason }),
};

export default classService;
