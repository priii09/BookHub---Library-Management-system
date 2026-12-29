import React, { useEffect, useState } from "react";
import api from "../api";

function Dashboard({ user }) {
    const [data, setData] = useState({
        totalBooks: 0,
        availableBooks: 0,
        students: 0,
        issuedBooks: 0,
        overdueBooks: 0
    });

    const [myBooks, setMyBooks] = useState([]);

    useEffect(() => {
        if (user.role === "admin") {
            api.get("/admin/dashboard")
                .then(res => setData(res.data))
                .catch(() => alert("Unable to load dashboard"));
        } else {
            api.get("/issues/my-books")
                .then(res => setMyBooks(res.data))
                .catch(() => alert("Unable to load books"));
        }
    }, [user.role]);

    if (user.role === "student") {
        return (
            <div>
                <h3>Welcome, {user.name}</h3>
                <p className="text-muted">Your library overview</p>

                <div className="row g-3">
                    <div className="col-md-4">
                        <div className="stat-card">
                            <h4>{myBooks.filter(b => b.status === "issued").length}</h4>
                            Currently Issued
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="stat-card">
                            <h4>{myBooks.filter(b =>
                                b.status === "issued" &&
                                new Date(b.dueDate) < new Date()
                            ).length}</h4>
                            Overdue Books
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="stat-card">
                            <h4>{myBooks.length}</h4>
                            Total Borrowings
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const cards = [
        ["Total Books", data.totalBooks],
        ["Available Books", data.availableBooks],
        ["Registered Students", data.students],
        ["Issued Books", data.issuedBooks],
        ["Overdue Books", data.overdueBooks]
    ];

    return (
        <div>
            <h3>Admin Dashboard</h3>
            <p className="text-muted">Library statistics overview</p>

            <div className="row g-3">
                {cards.map((item, index) => (
                    <div className="col-md-4" key={index}>
                        <div className="stat-card">
                            <h3>{item[1]}</h3>
                            <p>{item[0]}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Dashboard;