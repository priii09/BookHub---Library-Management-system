import React, { useEffect, useState } from "react";
import api from "../api";

function IssueManagement() {
    const [issues, setIssues] = useState([]);

    useEffect(() => {
        api.get("/issues/all")
            .then(res => setIssues(res.data))
            .catch(() => alert("Unable to fetch issue records"));
    }, []);

    return (
        <div>
            <h3>Issue Management</h3>

            <div className="table-responsive mt-3">
                <table className="table table-bordered table-hover">
                    <thead className="table-dark">
                        <tr>
                            <th>Student</th>
                            <th>Book</th>
                            <th>Issue Date</th>
                            <th>Due Date</th>
                            <th>Return Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {issues.map(item => (
                            <tr key={item._id}>
                                <td>{item.userId?.name || "Unknown"}</td>
                                <td>{item.bookId?.title || "Deleted"}</td>
                                <td>
                                    {new Date(item.issueDate).toLocaleDateString()}
                                </td>
                                <td>
                                    {new Date(item.dueDate).toLocaleDateString()}
                                </td>
                                <td>
                                    {item.returnDate
                                        ? new Date(item.returnDate).toLocaleDateString()
                                        : "-"}
                                </td>
                                <td>
                                    {item.status === "issued" &&
                                    new Date(item.dueDate) < new Date()
                                        ? "Overdue"
                                        : item.status}
                                </td>
                            </tr>
                        ))}

                        {issues.length === 0 && (
                            <tr>
                                <td colSpan="6" className="text-center">
                                    No issue records found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default IssueManagement;