import React, { useEffect, useState } from "react";
import api from "../api";

const initialForm = {
    title: "",
    author: "",
    category: "",
    isbn: "",
    totalCopies: 1
};

function AdminBooks() {
    const [books, setBooks] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editId, setEditId] = useState(null);

    const getBooks = async () => {
        try {
            const res = await api.get("/books", {
                params: { limit: 50 }
            });
            setBooks(res.data.books);
        } catch (error) {
            alert("Unable to fetch books");
        }
    };

    useEffect(() => {
        getBooks();
    }, []);

    const handleChange = e => {
        setForm({
            ...form,
            [e.target.name]: e.target.name === "totalCopies"
                ? Number(e.target.value)
                : e.target.value
        });
    };

    const saveBook = async e => {
        e.preventDefault();

        try {
            if (editId) {
                await api.put("/books/" + editId, form);
                alert("Book updated");
            } else {
                await api.post("/books", form);
                alert("Book added");
            }

            setForm(initialForm);
            setEditId(null);
            getBooks();
        } catch (error) {
            alert(error.response?.data?.message || "Operation failed");
        }
    };

    const editBook = book => {
        setForm({
            title: book.title,
            author: book.author,
            category: book.category,
            isbn: book.isbn,
            totalCopies: book.totalCopies
        });

        setEditId(book._id);
    };

    const deleteBook = async id => {
        if (!window.confirm("Delete this book?"))
            return;

        try {
            await api.delete("/books/" + id);
            alert("Book deleted");
            getBooks();
        } catch (error) {
            alert(error.response?.data?.message || "Delete failed");
        }
    };

    return (
        <div>
            <h3>Manage Books</h3>

            <form onSubmit={saveBook} className="card p-3 my-3">
                <h5>{editId ? "Update Book" : "Add New Book"}</h5>

                <div className="row g-2">
                    {["title", "author", "category", "isbn"].map(field => (
                        <div className="col-md-6" key={field}>
                            <input
                                className="form-control"
                                name={field}
                                placeholder={field.toUpperCase()}
                                value={form[field]}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    ))}

                    <div className="col-md-6">
                        <input
                            className="form-control"
                            type="number"
                            name="totalCopies"
                            min="1"
                            value={form.totalCopies}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="mt-3">
                    <button className="btn btn-primary">
                        {editId ? "Update Book" : "Add Book"}
                    </button>

                    {editId && (
                        <button
                            type="button"
                            className="btn btn-secondary ms-2"
                            onClick={() => {
                                setEditId(null);
                                setForm(initialForm);
                            }}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="table-responsive">
                <table className="table table-bordered">
                    <thead className="table-dark">
                        <tr>
                            <th>Title</th>
                            <th>Author</th>
                            <th>Copies</th>
                            <th>Available</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {books.map(book => (
                            <tr key={book._id}>
                                <td>{book.title}</td>
                                <td>{book.author}</td>
                                <td>{book.totalCopies}</td>
                                <td>{book.availableCopies}</td>
                                <td>
                                    <button
                                        className="btn btn-warning btn-sm me-2"
                                        onClick={() => editBook(book)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => deleteBook(book._id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminBooks;