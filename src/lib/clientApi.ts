import axios, { AxiosResponse } from "axios";

const clientApi = axios.create({
  baseURL: "/api/proxy",
  timeout: 5000,
});

clientApi.interceptors.response.use(
  (response: AxiosResponse) => {
    return response.data;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default clientApi;