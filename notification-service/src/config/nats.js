const { connect } = require("nats");

const connectNATS = async () => {
    try {
        const nc = await connect({
            servers: process.env.NATS_URL || "nats://localhost:4222",
            user: process.env.NATS_USER,
            pass: process.env.NATS_PASSWORD
        });

        console.log("Notification Service connected to NATS");

        return nc;
    } catch (error) {
        console.error("NATS connection failed:", error.message);
        throw error;
    }
};

module.exports = connectNATS;