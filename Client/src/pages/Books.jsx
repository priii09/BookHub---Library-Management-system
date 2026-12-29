import React, { useEffect, useState } from "react";
import api from "../api";

function Books({ user }) {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const getBooks = async () => {
        try {
            const res = await api.get("/books", {
                params: { search, page, limit: 10 }
            });
            setBooks(res.data.books);
        } catch (error) {
            alert("Unable to fetch books");
        }
    };

    useEffect(() => {
        const timer = setTimeout(getBooks, 300);
        return () => clearTimeout(timer);
    }, [search, page]);

    const issueBook = async id => {
        try {
            const res = await api.post("/issues/issue/" + id);
            alert(res.data.message);
            getBooks();
        } catch (error) {
            alert(error.response?.data?.message || "Issue failed");
        }
    };

    return (
        <div>
            <h3>Book Collection</h3>

            <input
                className="form-control my-3"
                placeholder="Search by title or author"
                value={search}
                onChange={e => {
                    setSearch(e.target.value);
                    setPage(1);
                }}
            />

            <div className="table-responsive">
                <table className="table table-bordered table-hover">
                    <thead className="table-dark">
                        <tr>
                            <th>Title</th>
                            <th>Author</th>
                            <th>Category</th>
                            <th>Total</th>
                            <th>Available</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {books.map(book => (
                            <tr key={book._id}>
                                <td>{book.title}</td>
                                <td>{book.author}</td>
                                <td>{book.category}</td>
                                <td>{book.totalCopies}</td>
                                <td>
                                    <span className={
                                        book.availableCopies > 0
                                            ? "badge bg-success"
                                            : "badge bg-danger"
                                    }>
                                        {book.availableCopies}
                                    </span>
                                </td>
                                <td>
                                    {user.role === "student" && (
                                        <button
                                            className="btn btn-primary btn-sm"
                                            disabled={book.availableCopies === 0}
                                            onClick={() => issueBook(book._id)}
                                        >
                                            Issue Book
                                        </button>
                                    )}

                                    {user.role === "admin" && (
                                        <span className="text-muted">
                                            Admin
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}

                        {books.length === 0 && (
                            <tr>
                                <td colSpan="6" className="text-center">
                                    No books found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="d-flex gap-2">
                <button
                    className="btn btn-secondary"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                >
                    Previous
                </button>

                <button
                    className="btn btn-secondary"
                    disabled={books.length < 10}
                    onClick={() => setPage(page + 1)}
                >
                    Next
                </button>
            </div>
        </div>
    );
}

export default Books;