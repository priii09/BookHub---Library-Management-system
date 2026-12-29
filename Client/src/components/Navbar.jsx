import React from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function Navbar({ user, setUser }) {
    const navigate = useNavigate();

    const logout = async () => {
        try {
            await api.post("/auth/logout");
            setUser(null);
            navigate("/");
        } catch (error) {
            alert("Logout failed");
        }
    };

    return (
        <nav className="navbar navbar-dark bg-dark px-4">
            <Link className="navbar-brand fw-bold" to="/dashboard">
                BookHub
            </Link>

            <div className="d-flex align-items-center gap-3">
                <span className="text-white">
                    {user.name}
                </span>

                <button
                    className="btn btn-outline-light btn-sm"
                    onClick={logout}
                >
                    Logout
                </button>
            </div>
        </nav>
    );
}

export default Navbar;