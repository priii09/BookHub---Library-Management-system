const express = require("express");
const { z } = require("zod");
const Book = require("../models/Book");
const { auth, admin } = require("../middleware/auth");

const router = express.Router();

const bookSchema = z.object({
    title: z.string().trim().min(1).max(150),
    author: z.string().trim().min(1).max(100),
    category: z.string().trim().min(1).max(60),
    isbn: z.string().trim().min(5).max(30),
    totalCopies: z.number().int().min(1).max(10000)
});

router.get("/", async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const search = String(req.query.search || "").trim().slice(0, 100);

        const filter = search
            ? { $text: { $search: search } }
            : {};

        const [books, count] = await Promise.all([
            Book.find(filter)
                .sort({ title: 1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Book.countDocuments(filter)
        ]);

        res.json({ count, page, books });
    } catch (error) {
        res.status(500).json({ message: "Unable to fetch books" });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book)
            return res.status(404).json({ message: "Book not found" });

        res.json(book);
    } catch (error) {
        res.status(400).json({ message: "Invalid book ID" });
    }
});

router.post("/", auth, admin, async (req, res) => {
    try {
        const data = bookSchema.parse(req.body);

        const book = await Book.create({
            ...data,
            availableCopies: data.totalCopies
        });

        res.status(201).json(book);
    } catch (error) {
        res.status(400).json({ message: "Invalid book details or duplicate ISBN" });
    }
});

router.put("/:id", auth, admin, async (req, res) => {
    try {
        const data = bookSchema.parse(req.body);
        const book = await Book.findById(req.params.id);

        if (!book)
            return res.status(404).json({ message: "Book not found" });

        const issued = book.totalCopies - book.availableCopies;

        if (data.totalCopies < issued)
            return res.status(400).json({
                message: "Total copies cannot be less than issued copies"
            });

        Object.assign(book, data);
        book.availableCopies = data.totalCopies - issued;

        await book.save();

        res.json(book);
    } catch (error) {
        res.status(400).json({ message: "Unable to update book" });
    }
});

router.delete("/:id", auth, admin, async (req, res) => {
    try {
        const Issue = require("../models/Issue");

        const active = await Issue.exists({
            bookId: req.params.id,
            status: "issued"
        });

        if (active)
            return res.status(400).json({
                message: "Cannot delete a book that is currently issued"
            });

        const book = await Book.findByIdAndDelete(req.params.id);

        if (!book)
            return res.status(404).json({ message: "Book not found" });

        res.json({ message: "Book deleted" });
    } catch (error) {
        res.status(400).json({ message: "Unable to delete book" });
    }
});

module.exports = router;