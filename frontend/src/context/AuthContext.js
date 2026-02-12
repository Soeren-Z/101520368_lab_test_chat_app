import { createContext, useState } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");

    const [user, setUser] = useState(savedUser ? JSON.parse(savedUser) : null);
    const [token, setToken] = useState(savedToken || null);

    const login = (data) => {
        localStorage.setItem("user", JSON.stringify(data.username));
        localStorage.setItem("token", data.token);
        setUser(data.username);
        setToken(data.token);
    };

    const logout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setUser(null);
        setToken(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
