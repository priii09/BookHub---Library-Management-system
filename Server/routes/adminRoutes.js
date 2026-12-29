const express = require("express");
const Book = require("../models/Book");
const User = require("../models/User");
const Issue = require("../models/Issue");
const { auth, admin } = require("../middleware/auth");

const router = express.Router();

router.get("/dashboard", auth, admin, async (req, res) => {
    try {
        const [books, available, students, issued, overdue] =
            await Promise.all([
                Book.aggregate([
                    { $group: { _id: null, total: { $sum: "$totalCopies" } } }
                ]),
                Book.aggregate([
                    { $group: { _id: null, total: { $sum: "$availableCopies" } } }
                ]),
                User.countDocuments({ role: "student" }),
                Issue.countDocuments({ status: "issued" }),
                Issue.countDocuments({
                    status: "issued",
                    dueDate: { $lt: new Date() }
                })
            ]);

        res.json({
            totalBooks: books[0]?.total || 0,
            availableBooks: available[0]?.total || 0,
            students,
            issuedBooks: issued,
            overdueBooks: overdue
        });
    } catch (error) {
        res.status(500).json({ message: "Dashboard error" });
    }
});

module.exports = router;