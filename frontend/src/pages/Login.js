import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../api/authService";
import { AuthContext } from "../context/AuthContext";

export default function Login() {
    const { login } = useContext(AuthContext);

    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });
    const [submittedData, setSubmittedData] = useState(null);

    const [errors, setErrors] = useState({});
    const validateForm = () => {
        let newErrors = {};

        if (!formData.username) {
            newErrors.username = "Username is required.";
        }
        if (!formData.password) {
            newErrors.password = "Password is required.";
        }
        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const navigate = useNavigate();

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!validateForm()) {
            return;
        }
        try {
            const response = await authService.login({
                username: formData.username,
                password: formData.password,
            });
            login(response.data);
            navigate("/chat", { replace: true });
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Login failed");
        }
    };

    return (
        <div className="max-w-lg mx-auto mt-10 p-6 border rounded-2xl shadow-md">
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Login</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="username" className="block font-medium">Username:</label>
                    <input
                        id="username"
                        name="username"
                        type="text"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="Username"
                        required
                        className="w-full border rounded p-2" />
                    {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
                </div>
                <div>
                    <label htmlFor="password" className="block font-medium">Password:</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Password"
                        required
                        className="w-full border rounded p-2" />
                    {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white font-semibold p-2 rounded hover:bg-blue-700">Login</button>
            </form>
            <p className="mt-4 text-center text-gray-600">Don't have an account? <Link to="/signup" className="text-blue-600 hover:underline">Signup</Link></p>
        </div>
    );
}