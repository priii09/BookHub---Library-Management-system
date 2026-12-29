const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token)
            return res.status(401).json({ message: "Login required" });

        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        res.status(401).json({ message: "Invalid or expired session" });
    }
};

const admin = (req, res, next) => {
    if (req.user.role !== "admin")
        return res.status(403).json({ message: "Admin access required" });

    next();
};

module.exports = { auth, admin };