const express = require("express");
const { body, validationResult } = require("express-validator");

const {
    registerUser,
    loginUser
} = require("../controllers/userController");

const router = express.Router();

const handleValidation = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array()
        });
    }

    next();
};

// Register
router.post(
    "/users",
    [
        body("name")
            .trim()
            .notEmpty()
            .withMessage("Name is required"),

        body("email")
            .isEmail()
            .withMessage("Valid email is required")
            .normalizeEmail(),

        body("password")
            .isLength({ min: 6 })
            .withMessage("Password must be at least 6 characters")
    ],
    handleValidation,
    registerUser
);

// Login
router.post(
    "/login",
    [
        body("email")
            .isEmail()
            .withMessage("Valid email is required")
            .normalizeEmail(),

        body("password")
            .notEmpty()
            .withMessage("Password is required")
    ],
    handleValidation,
    loginUser
);

module.exports = router;