require('dotenv').config();

const express = require('express');
const connectDB = require('./config/db');
const { connectNATS } = require('./config/nats');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.use(express.json());

connectDB();

app.use("/", userRoutes);

app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        service: "user-service",
        message: "user service is running"
    });
});

const startServer = async () => {
    try {
        await connectNATS();

        const port = process.env.PORT || 3000;

        app.listen(port, () => {
            console.log(`User service is running on port ${port}`);
        });

    } catch (error) {
        console.error("Failed to start user service:", error.message);
        process.exit(1);
    }
};

startServer();