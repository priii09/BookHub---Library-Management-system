
import React, { useEffect, useState } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet
} from "react-router-dom";

import api from "./api";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import MyBooks from "./pages/MyBooks";
import AdminBooks from "./pages/AdminBooks";
import IssueManagement from "./pages/IssueManagement";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

function Layout({ user, setUser }) {
    return (
        <>
            <Navbar user={user} setUser={setUser} />

            <div className="main-layout">
                <Sidebar user={user} />

                <div className="content">
                    <Outlet />
                </div>
            </div>
        </>
    );
}

function Protected({ user, role }) {
    if (!user) {
        return <Navigate to="/" replace />;
    }

    if (role && user.role !== role) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            try {
                const res = await api.get("/auth/me");
                setUser(res.data.user);
            } catch (error) {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkUser();
    }, []);

    if (loading) {
        return <h4 className="text-center mt-5">Loading...</h4>;
    }

    return (
        <BrowserRouter>
            <Routes>

                <Route
                    path="/"
                    element={
                        user
                            ? <Navigate to="/dashboard" replace />
                            : <Login setUser={setUser} />
                    }
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route element={<Protected user={user} />}>

                    <Route
                        element={
                            <Layout user={user} setUser={setUser} />
                        }
                    >

                        <Route
                            path="/dashboard"
                            element={<Dashboard user={user} />}
                        />

                        <Route
                            path="/books"
                            element={<Books user={user} />}
                        />

                        <Route element={<Protected user={user} role="student" />}>
                            <Route
                                path="/my-books"
                                element={<MyBooks />}
                            />
                        </Route>

                        <Route element={<Protected user={user} role="admin" />}>
                            <Route
                                path="/admin/books"
                                element={<AdminBooks />}
                            />

                            <Route
                                path="/admin/issues"
                                element={<IssueManagement />}
                            />
                        </Route>

                    </Route>
                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
