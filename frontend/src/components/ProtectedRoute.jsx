import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute({ children, allowedRole }) {

    const { user } = useAuth();

    // Check whether the user is logged in

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Check whether the user has the required role

    if (allowedRole && user.role !== allowedRole) {
        return <Navigate to="/" replace />;
    }

    // Allow access to the requested page

    return children;
}

export default ProtectedRoute;