const express = require("express");
const Issue = require("../models/Issue");
const Book = require("../models/Book");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.post("/issue/:bookId", auth, async (req, res) => {
    let reserved = false;

    try {
        const active = await Issue.findOne({
            userId: req.user.id,
            bookId: req.params.bookId,
            status: "issued"
        });

        if (active)
            return res.status(400).json({
                message: "You already have this book"
            });

        const book = await Book.findOneAndUpdate(
            {
                _id: req.params.bookId,
                availableCopies: { $gt: 0 }
            },
            { $inc: { availableCopies: -1 } },
            { new: true }
        );

        if (!book)
            return res.status(400).json({
                message: "Book not available"
            });

        reserved = true;

        const issue = await Issue.create({
            userId: req.user.id,
            bookId: book._id,
            dueDate: new Date(Date.now() + 14 * 86400000)
        });

        res.status(201).json({
            message: "Book issued successfully",
            issue
        });
    } catch (error) {
        if (reserved) {
            await Book.updateOne(
                { _id: req.params.bookId },
                { $inc: { availableCopies: 1 } }
            );
        }

        res.status(400).json({
            message: "Unable to issue book"
        });
    }
});

router.get("/my-books", auth, async (req, res) => {
    try {
        const issues = await Issue.find({
            userId: req.user.id
        })
        .populate("bookId")
        .sort({ createdAt: -1 });

        res.json(issues);
    } catch (error) {
        res.status(500).json({ message: "Unable to fetch records" });
    }
});

router.put("/return/:id", auth, async (req, res) => {
    try {
        const issue = await Issue.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id,
                status: "issued"
            },
            {
                status: "returned",
                returnDate: new Date()
            },
            { new: true }
        );

        if (!issue)
            return res.status(404).json({
                message: "Active issue record not found"
            });

        await Book.updateOne(
            { _id: issue.bookId },
            { $inc: { availableCopies: 1 } }
        );

        res.json({ message: "Book returned successfully" });
    } catch (error) {
        res.status(400).json({ message: "Unable to return book" });
    }
});

router.get("/all", auth, async (req, res) => {
    try {
        if (req.user.role !== "admin")
            return res.status(403).json({ message: "Admin access required" });

        const issues = await Issue.find()
            .populate("userId", "name email")
            .populate("bookId", "title author")
            .sort({ createdAt: -1 });

        res.json(issues);
    } catch (error) {
        res.status(500).json({ message: "Unable to fetch issue records" });
    }
});

module.exports = router;