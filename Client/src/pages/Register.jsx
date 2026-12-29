import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const register = async (e) => {
        e.preventDefault();

        try {
            const res = await api.post("/auth/register", form);
            alert(res.data.message);
            navigate("/");
        } catch (error) {
            console.log(error.response?.data || error);
            alert(error.response?.data?.message || "Registration failed");
        }
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="container mt-5">
            <div className="card p-4 mx-auto" style={{ maxWidth: "400px" }}>
                <h3 className="text-center mb-4">Register</h3>

                <form onSubmit={register}>
                    <input
                        type="text"
                        name="name"
                        className="form-control mb-3"
                        placeholder="Name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="email"
                        name="email"
                        className="form-control mb-3"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        className="form-control mb-3"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        minLength="8"
                        required
                    />

                    <button className="btn btn-primary w-100" type="submit">
                        Register
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Register;