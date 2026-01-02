import { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (storedUser) {
            setUser(storedUser);
        }
        setLoading(false);
    }, []);

    const signup = async (userData) => {
        try {
            const { data } = await api.post('/auth/signup', userData);
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data);
            toast.success('Account created successfully!');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Signup failed';
            toast.error(message);
            throw error;
        }
    };

    const login = async (userData) => {
        try {
            const { data } = await api.post('/auth/login', userData);
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data);
            toast.success('Logged in successfully!');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Login failed';
            toast.error(message);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
        toast.success('Logged out');
    };

    return (
        <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
