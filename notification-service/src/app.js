require("dotenv").config();

const connectNATS = require("./config/nats");
const subscribeToUserCreated = require("./subscribers/userSubscriber");

let nc;

const startService = async () => {
    try {
        nc = await connectNATS();
        console.log("Notification Service started");  
        await subscribeToUserCreated(nc);

    } catch (error) {
        console.error(
            "Notification Service failed",
            error.message
        );

        process.exit(1);
    }
};

const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down...`);

    try {
        if (nc) {
            await nc.drain();
            console.log("NATS connection closed");
        }

        process.exit(0);
    } catch (error) {
        console.error("Error during shutdown:", error.message);
        process.exit(1);
    }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startService();