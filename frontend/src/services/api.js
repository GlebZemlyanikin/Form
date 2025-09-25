import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const api = axios.create({
    baseURL: API_BASE,
});

export function setAuthToken(token) {
    if (token) {
        api.defaults.headers.common.Authorization = `Bearer ${token}`;
        localStorage.setItem('token', token);
    } else {
        delete api.defaults.headers.common.Authorization;
        localStorage.removeItem('token');
    }
}

const stored = localStorage.getItem('token');
if (stored) setAuthToken(stored);

export async function login(email, password) {
    const { data } = await api.post('/api/auth/login', { email, password });
    setAuthToken(data.token);
    return data;
}

export async function submitApplication(payload) {
    return api.post('/api/applications', payload).then((r) => r.data);
}

export async function fetchApplications(params) {
    return api.get('/api/applications', { params }).then((r) => r.data);
}
