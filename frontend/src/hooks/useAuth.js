import { useState, useEffect, useCallback } from 'react';
import { login as apiLogin, setAuthToken } from '../services/api';

export function useAuth() {
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const [user, setUser] = useState(() => {
        const raw = localStorage.getItem('user');
        return raw ? JSON.parse(raw) : null;
    });

    useEffect(() => {
        setAuthToken(token);
    }, [token]);

    const login = useCallback(async (email, password) => {
        const data = await apiLogin(email, password);
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    }, []);

    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
        setAuthToken(null);
        localStorage.removeItem('user');
    }, []);

    return { token, user, login, logout, isAuthenticated: Boolean(token) };
}
