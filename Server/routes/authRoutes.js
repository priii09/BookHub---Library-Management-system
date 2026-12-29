
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/User");
const { auth } = require("../middleware/auth");

const router = express.Router();

const registerSchema = z.object({
    name: z.string().trim().min(2).max(60),
    email: z.string().trim().email().max(254),
    password: z.string().min(8).max(72)
});

router.post("/register", async (req, res) => {
    try {
        const data = registerSchema.parse(req.body);
        const email = data.email.toLowerCase();

        const exists = await User.findOne({ email });

        if (exists) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const password = await bcrypt.hash(data.password, 12);

        const user = await User.create({
            name: data.name,
            email,
            password,
            role: "student"
        });

        res.status(201).json({
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.log("Registration Error:", error);

        if (error.code === 11000) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        if (error.name === "ZodError") {
            return res.status(400).json({
                message: "Invalid registration details"
            });
        }

        res.status(500).json({
            message: "Registration failed"
        });
    }
});

router.post("/login", async (req, res) => {
    try {
        const data = z.object({
            email: z.string().email(),
            password: z.string().min(1).max(72)
        }).parse(req.body);

        const user = await User.findOne({
            email: data.email.toLowerCase()
        });

        if (!user || !(await bcrypt.compare(data.password, user.password))) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 86400000
        });

        res.json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.log("Login Error:", error);
        res.status(400).json({
            message: "Invalid login details"
        });
    }
});

router.get("/me", auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("name email role");

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        res.json({ user });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch user"
        });
    }
});

router.post("/logout", (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/"
    });

    res.json({ message: "Logged out" });
});

module.exports = router;
