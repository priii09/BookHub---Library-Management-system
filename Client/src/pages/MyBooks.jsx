import React, { useEffect, useState } from "react";
import api from "../api";

function MyBooks() {
    const [books, setBooks] = useState([]);

    const getBooks = async () => {
        try {
            const res = await api.get("/issues/my-books");
            setBooks(res.data);
        } catch (error) {
            alert("Unable to fetch issued books");
        }
    };

    useEffect(() => {
        getBooks();
    }, []);

    const returnBook = async id => {
        if (!window.confirm("Are you sure you want to return this book?"))
            return;

        try {
            const res = await api.put("/issues/return/" + id);
            alert(res.data.message);
            getBooks();
        } catch (error) {
            alert(error.response?.data?.message || "Return failed");
        }
    };

    return (
        <div>
            <h3>My Books</h3>

            <div className="table-responsive mt-3">
                <table className="table table-bordered">
                    <thead className="table-dark">
                        <tr>
                            <th>Book</th>
                            <th>Issue Date</th>
                            <th>Due Date</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {books.map(item => (
                            <tr key={item._id}>
                                <td>{item.bookId?.title || "Book deleted"}</td>
                                <td>
                                    {new Date(item.issueDate).toLocaleDateString()}
                                </td>
                                <td>
                                    {new Date(item.dueDate).toLocaleDateString()}
                                </td>
                                <td>
                                    {item.status === "issued" &&
                                    new Date(item.dueDate) < new Date()
                                        ? "Overdue"
                                        : item.status}
                                </td>
                                <td>
                                    {item.status === "issued" && (
                                        <button
                                            className="btn btn-success btn-sm"
                                            onClick={() => returnBook(item._id)}
                                        >
                                            Return
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}

                        {books.length === 0 && (
                            <tr>
                                <td colSpan="5" className="text-center">
                                    No borrowing records found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default MyBooks;