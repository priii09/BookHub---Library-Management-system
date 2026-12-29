import React from "react";
import { NavLink } from "react-router-dom";

function Sidebar({ user }) {
    return (
        <div className="sidebar bg-dark text-white p-3">
            <h5 className="mb-4">Menu</h5>

            <NavLink to="/dashboard" className="side-link">
                Dashboard
            </NavLink>

            <NavLink to="/books" className="side-link">
                Books
            </NavLink>

            {user.role === "student" && (
                <NavLink to="/my-books" className="side-link">
                    My Books
                </NavLink>
            )}

            {user.role === "admin" && (
                <>
                    <NavLink to="/admin/books" className="side-link">
                        Manage Books
                    </NavLink>

                    <NavLink to="/admin/issues" className="side-link">
                        Issue Management
                    </NavLink>
                </>
            )}
        </div>
    );
}

export default Sidebar;