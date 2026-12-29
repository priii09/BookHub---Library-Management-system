import React from "react";
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute({ user, role }) {
    if (!user) {
        return <Navigate to="/" replace />;
    }

    if (role && user.role !== role) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;