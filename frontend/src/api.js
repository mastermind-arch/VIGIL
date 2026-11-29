import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api/v1",
});

export const getEvidence = async () => {
  const response = await API.get("/evidence");
  return response.data;
};

export default API;

export const getCases = async () => {
  const response = await API.get("/cases");
  return response.data;
};

export const createCase = async (caseData) => {
  const response = await API.post("/cases", caseData);
  return response.data;
};

export const getCaseEvidence = async (caseId) => {
  const response = await API.get(`/cases/${caseId}/evidence`);
  return response.data;
};

export const linkEvidenceToCase = async (caseId, evidenceId) => {
  const response = await API.post(`/cases/${caseId}/evidence`, {
    evidence_id: evidenceId,
  });
  return response.data;
};

export const getEvidenceAudit = async (evidenceId) => {
  const response = await API.get(`/evidence/${evidenceId}/audit`);
  return response.data;
};

export const getIntegrityHistory = async () => {
  const response = await API.get("/integrity/history");
  return response.data;
};

export const getCaseActivity = async (caseId) => {
  const response = await API.get(`/cases/${caseId}/activity`);
  return response.data;
};

export const getCaseNotes = async (caseId) => {
  const response = await API.get(`/cases/${caseId}/notes`);
  return response.data;
};

export const addCaseNote = async (caseId, note) => {
  const response = await API.post(`/cases/${caseId}/notes`, { note });
  return response.data;
};
