const express = require("express");
const Category = require("../models/Category");
const { auth, admin } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: "Unable to fetch categories" });
    }
});

router.post("/", auth, admin, async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name || name.trim().length < 2) {
            return res.status(400).json({
                message: "Enter a valid category name"
            });
        }

        const category = await Category.create({
            name: name.trim(),
            description
        });

        res.status(201).json(category);
    } catch (error) {
        res.status(400).json({
            message: "Category already exists or invalid data"
        });
    }
});

module.exports = router;