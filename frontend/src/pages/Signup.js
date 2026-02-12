import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../api/authService";

export default function Signup() {
    const [formData, setFormData] = useState({
        username: "",
        firstname: "",
        lastname: "",
        password: "",
    });
    const [submittedData, setSubmittedData] = useState(null);

    const [errors, setErrors] = useState({});
    const validateForm = () => {
        let newErrors = {};

        if (!formData.username) {
            newErrors.username = "Username is required.";
        }
        if (!formData.firstname) {
            newErrors.firstname = "First Name is required.";
        }
        if (!formData.lastname) {
            newErrors.lastname = "Last Name is required.";
        }
        if (!formData.password) {
            newErrors.password = "Password is required.";
        } else if (formData.password.length < 8) {
            newErrors.password = "Password must be at least 8 characters.";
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
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!validateForm()) {
            return;
        }
        try {
            const response = await authService.signup({
                username: formData.username,
                firstname: formData.firstname,
                lastname: formData.lastname,
                password: formData.password,
            });
            navigate("/");
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Signup failed");
        }
    };

    return (
        <div className="max-w-lg mx-auto mt-10 p-6 border rounded-2xl shadow-md">
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Signup</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="mb-4">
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
                <div className="mb-4">
                    <label htmlFor="firstname" className="block font-medium">First Name:</label>
                    <input
                        id="firstname"
                        name="firstname"
                        type="firstname"
                        value={formData.firstname}
                        onChange={handleChange}
                        placeholder="First Name"
                        required
                        className="w-full border rounded p-2" />
                    {errors.firstname && <p className="text-red-500 text-sm mt-1">{errors.firstname}</p>}
                </div>
                <div className="mb-4">
                    <label htmlFor="lastname" className="block font-medium">Last Name:</label>
                    <input
                        id="lastname"
                        name="lastname"
                        type="lastname"
                        value={formData.lastname}
                        onChange={handleChange}
                        placeholder="First Name"
                        required
                        className="w-full border rounded p-2" />
                    {errors.lastname && <p className="text-red-500 text-sm mt-1">{errors.lastname}</p>}
                </div>
                <div className="mb-6">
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
                <button type="submit" className="w-full bg-blue-600 text-white font-semibold p-2 rounded hover:bg-blue-700">Create Account</button>
            </form>
            <p className="mt-4 text-center text-gray-600">Already have an account? <Link to="/" className="text-blue-600 hover:underline">Login</Link></p>
        </div>
    );
}