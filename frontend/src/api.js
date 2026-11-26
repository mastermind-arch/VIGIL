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
