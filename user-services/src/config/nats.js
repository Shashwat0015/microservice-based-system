const { connect, StringCodec } = require("nats");

let nc;
let js;

const sc = StringCodec();

const connectNATS = async () => {
    try {
        nc = await connect({
            servers: process.env.NATS_URL || "nats://localhost:4222",
            user: process.env.NATS_USER,
            pass: process.env.NATS_PASSWORD
        });

        js = nc.jetstream();

        console.log("NATS connected successfully");

        // Create/get JetStream manager
        const jsm = await nc.jetstreamManager();

        // Create stream if it doesn't already exist
        try {
            await jsm.streams.info("USERS");
            console.log("USERS stream already exists");
        } catch (error) {
            await jsm.streams.add({
                name: "USERS",
                subjects: ["user.created"]
            });

            console.log("USERS stream created");
        }

        return nc;
    } catch (error) {
        console.error("NATS connection failed:", error.message);
        throw error;
    }
};

const publishUserCreated = async (user) => {
    if (!js) {
        throw new Error("NATS JetStream is not available");
    }

    const event = {
        event: "user.created",
        data: {
            userId: user._id.toString(),
            name: user.name,
            email: user.email
        },
        timestamp: new Date().toISOString()
    };

    await js.publish(
        "user.created",
        sc.encode(JSON.stringify(event))
    );

    console.log("Published user.created event to JetStream");
};

module.exports = {
    connectNATS,
    publishUserCreated
};