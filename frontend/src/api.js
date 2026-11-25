import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api/v1",
});

export const getEvidence = async () => {
  const response = await API.get("/evidence");
  return response.data;
};

export default API;
