require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();
app.use(helmet());
app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: {
        success: false,
        message: "Too many requests from this IP, please try again later."
    }
})); 

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "api-gateway",
        message: "API Gateway is running"
    });
});

// LOGIN
app.use(
    "/users/login",
    createProxyMiddleware({
        target: "http://127.0.0.1:3000",
        changeOrigin: true,
        pathRewrite: {
            "^/$": "/login"
        },
        on: {
            error: (err, req, res) => {
                console.error("Login Proxy Error:", err);
            }
        }
    })
);

// USER
app.use(
    "/users",
    createProxyMiddleware({
        target: "http://127.0.0.1:3000",
        changeOrigin: true,
        pathRewrite: {
            "^/$": "/users"
        },
        on: {
            error: (err, req, res) => {
                console.error("User Proxy Error:", err);
            }
        }
    })
);

const port = process.env.PORT || 4000;

app.listen(port, () => {
    console.log(`API Gateway is running on port ${port}`);
});