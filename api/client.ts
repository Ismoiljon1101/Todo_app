import axios, { InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

// REPLACE WITH YOUR LOCAL IP ADDRESS
// Android Emulator uses 10.0.2.2 to access localhost
// Physical device needs your computer's LAN IP (e.g., 192.168.1.x)
const BASE_URL = 'http://192.168.0.7:5000/api';

const apiClient = axios.create({
    baseURL: BASE_URL,
});

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
    const token = await SecureStore.getItemAsync('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default apiClient;
