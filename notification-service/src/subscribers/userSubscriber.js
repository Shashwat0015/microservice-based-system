const { StringCodec, AckPolicy } = require("nats");

const sc = StringCodec();

const subscribeToUserCreated = async (nc) => {
    const js = nc.jetstream();

    const jsm = await nc.jetstreamManager();

    // Create durable consumer if it doesn't exist
    try {
        await jsm.consumers.info("USERS", "notification-service");
        console.log("Durable consumer already exists");
    } catch (error) {
        await jsm.consumers.add("USERS", {
            durable_name: "notification-service",
            ack_policy: AckPolicy.Explicit,
            max_deliver: 5
        });

        console.log("Durable consumer created");
    }

    const consumer = await js.consumers.get(
        "USERS",
        "notification-service"
    );

    console.log("Subscribed to user.created using JetStream");

    const messages = await consumer.consume();

    for await (const message of messages) {
        try {
            const data = JSON.parse(
                sc.decode(message.data)
            );

            // Event validation
            if (
                !data.event ||
                data.event !== "user.created" ||
                !data.data ||
                !data.data.userId ||
                !data.data.name ||
                !data.data.email
            ) {
                console.error("Invalid user.created event");

                // ACK invalid message so it isn't retried forever
                message.ack();
                continue;
            }

            console.log("Received user.created event:");
            console.log(data);

            console.log(
                `Notification: Welcome ${data.data.name}!`
            );
            message.ack();

            console.log("Message acknowledged");
        } catch (error) {
            console.error(
                "Error processing user.created event:",
                error.message
            );
        }
    }
};

module.exports = subscribeToUserCreated;