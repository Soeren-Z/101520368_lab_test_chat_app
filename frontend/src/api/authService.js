import axios from "./axiosClient";

const API_URL = "http://localhost:3000/api/v1"

const authService = {
    login: (data) => {
        console.log("Sending login request:", data);
        return axios.post(`${API_URL}/auth/login`, data);
    },
    signup: (data) => {
        return axios.post(`${API_URL}/auth/signup`, data);
    },
};

export default authService;