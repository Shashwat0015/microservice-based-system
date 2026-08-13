# Microservices-Based System

A secure and reliable microservices-based backend system built using **Node.js, Express.js, MongoDB, NATS, and NATS JetStream**.

The system demonstrates asynchronous, event-driven communication between services without using REST APIs or WebSockets for internal service-to-service communication.

---

## 1. Project Overview

The system consists of three main components:

* **API Gateway**
* **User Service**
* **Notification Service**

The **API Gateway** acts as the single entry point for client applications.

The **User Service** handles user-related operations and authentication.

The **Notification Service** processes notification events received asynchronously through **NATS JetStream**.

### Architecture

```text
                    Client
                      |
                      | HTTP
                      v
              +----------------+
              |  API Gateway   |
              |     :4000      |
              +----------------+
                      |
                      | HTTP Proxy
                      v
              +----------------+
              |  User Service  |
              |     :3000      |
              +----------------+
                      |
                      | Publish Event
                      v
              +----------------+
              | NATS JetStream |
              +----------------+
                      |
                      | Subscribe
                      v
              +----------------------+
              | Notification Service |
              +----------------------+
```

---

## 2. Key Features

* Microservices architecture
* API Gateway
* User authentication using JWT
* Password hashing using bcrypt
* MongoDB database
* Asynchronous service communication
* NATS message broker
* NATS JetStream persistence
* Durable consumers
* Message acknowledgements
* Automatic message redelivery
* Request validation
* Rate limiting
* Security headers using Helmet
* Environment-based configuration
* Centralized error handling
* Failure handling
* Decoupled User and Notification services

---

## 3. Technology Stack

| Component           | Technology     |
| ------------------- | -------------- |
| Runtime             | Node.js        |
| Framework           | Express.js     |
| Database            | MongoDB        |
| Authentication      | JWT            |
| Password Hashing    | bcrypt         |
| Message Broker      | NATS           |
| Message Persistence | NATS JetStream |
| API Gateway         | Express.js     |
| API Testing         | Postman        |
| Containerization    | Docker         |
| Version Control     | Git / GitHub   |

---

## 4. Project Structure

```text
microservice-based-system/
│
├── api-gateway/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── user-services/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── notification-service/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── architecture.png
├── API_DOCUMENTATION.md
├── README.md
├── .env.example
└── .gitignore
```

---

## 5. Service Responsibilities

### API Gateway

The API Gateway is the public entry point of the application.

Responsibilities:

* Accept client HTTP requests
* Route requests to backend services
* Apply rate limiting
* Apply security headers
* Handle gateway-level errors

Default port:

```text
4000
```

### User Service

The User Service manages user-related functionality.

Responsibilities:

* User registration
* User login
* Authentication
* JWT generation
* Password hashing
* User validation
* Publishing notification events

Default port:

```text
3000
```

### Notification Service

The Notification Service consumes events from NATS JetStream.

Responsibilities:

* Subscribe to notification events
* Process received events
* Acknowledge successfully processed messages
* Handle failed message processing
* Support reliable message delivery

---

## 6. Communication Architecture

External client communication uses HTTP:

```text
Client
   |
   | HTTP
   v
API Gateway
   |
   | HTTP
   v
User Service
```

Internal communication between User Service and Notification Service uses NATS JetStream:

```text
User Service
     |
     | Publish
     v
NATS JetStream
     |
     | Subscribe
     v
Notification Service
```

### Important Constraint

The User Service and Notification Service **do not communicate using REST APIs or WebSockets**.

All internal communication is asynchronous and broker-based through NATS JetStream.

---

## 7. NATS JetStream Reliability

NATS JetStream is used for reliable asynchronous communication.

The implementation supports:

* Persistent message storage
* Durable consumers
* Message acknowledgements
* Message redelivery
* Failure recovery

### Message Flow

```text
User Service
     |
     | Publish Event
     v
NATS JetStream
     |
     | Deliver
     v
Notification Service
     |
     | Successful processing
     v
    ACK
```

If message processing fails or the message is not acknowledged, JetStream can redeliver the message according to the configured consumer policy.

---

## 8. Authentication

The system uses **JWT-based authentication**.

After successful login, the User Service generates a JWT.

Authenticated requests should include:

```http
Authorization: Bearer <JWT_TOKEN>
```

Example:

```http
GET /users/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

---

## 9. Security

Security mechanisms implemented in the system include:

* JWT authentication
* Password hashing
* Request validation
* Rate limiting
* Helmet security headers
* Environment variables for secrets
* NATS authentication
* Centralized error handling

Sensitive credentials should never be committed to GitHub.

---

## 10. Environment Variables

Create environment files for the individual services based on `.env.example`.

Example:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

NATS_URL=nats://localhost:4222
NATS_USER=your_nats_user
NATS_PASSWORD=your_nats_password
```

Use your actual variable names from the service configuration.

**Do not commit real `.env` files or credentials to GitHub.**

---

## 11. Installation

Clone the repository:

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Move into the project directory:

```bash
cd microservice-based-system
```

Install dependencies for each service:

```bash
cd api-gateway
npm install
```

```bash
cd ../user-services
npm install
```

```bash
cd ../notification-service
npm install
```

---

## 12. Running the Services

Start NATS and MongoDB first.

Then start the Notification Service:

```bash
cd notification-service
npm start
```

Start the User Service:

```bash
cd user-services
npm start
```

Start the API Gateway:

```bash
cd api-gateway
npm start
```

The default architecture uses:

```text
API Gateway          : 4000
User Service         : 3000
Notification Service : configured through environment variables
NATS                 : configured through environment variables
MongoDB              : configured through environment variables
```

---

## 13. API Endpoints

The API Gateway exposes the client-facing APIs.

### Health Check

```http
GET http://localhost:4000/health
```

Example response:

```json
{
  "success": true,
  "service": "api-gateway",
  "message": "API Gateway is running"
}
```

### Login

```http
POST http://localhost:4000/users/login
```

Request:

```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

For complete API information, see:

**[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)**

---

## 14. Testing

The APIs can be tested using **Postman**.

### Health Check

```text
GET http://localhost:4000/health
```

### Login

```text
POST http://localhost:4000/users/login
```

Set:

```text
Content-Type: application/json
```

and provide the required request body.

The internal asynchronous communication can be verified through the User Service, NATS JetStream, and Notification Service logs.

---

## 15. Error Handling

The system uses appropriate HTTP status codes.

| Status Code | Meaning                        |
| ----------- | ------------------------------ |
| 200         | Request successful             |
| 201         | Resource created               |
| 400         | Bad request / validation error |
| 401         | Unauthorized                   |
| 403         | Forbidden                      |
| 404         | Resource not found             |
| 409         | Conflict                       |
| 429         | Too many requests              |
| 500         | Internal server error          |
| 502         | Backend service unavailable    |

---

## 16. Rate Limiting

The API Gateway uses rate limiting to protect backend services from excessive requests.

When the configured request limit is exceeded, the Gateway returns an error response.

Example:

```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

---

## 17. Failure Handling

The system is designed to handle failures in asynchronous communication.

If the Notification Service fails while processing a message:

```text
User Service
     |
     v
NATS JetStream
     |
     v
Notification Service
     |
     X Processing Failed
```

The message remains available according to the JetStream configuration and can be redelivered when the consumer becomes available again.

This prevents a temporary Notification Service failure from immediately causing message loss.

---

## 18. Architecture Diagram

The project includes an architecture diagram:

```text
architecture.png
```

The diagram represents:

```text
Client
  |
  v
API Gateway
  |
  v
User Service
  |
  v
NATS JetStream
  |
  v
Notification Service
```

---

## 19. Assignment Requirements

| Requirement                    | Implementation                        |
| ------------------------------ | ------------------------------------- |
| User Service                   | Implemented                           |
| Notification Service           | Implemented                           |
| API Gateway                    | Implemented                           |
| Asynchronous communication     | NATS JetStream                        |
| No REST between services       | Implemented                           |
| No WebSockets between services | Implemented                           |
| Secure communication           | NATS authentication/configuration     |
| Reliable delivery              | JetStream acknowledgements/redelivery |
| Authentication                 | JWT                                   |
| Password security              | bcrypt                                |
| Validation                     | Implemented                           |
| Error handling                 | Implemented                           |
| Rate limiting                  | API Gateway                           |
| Environment configuration      | `.env`                                |
| Architecture diagram           | `architecture.png`                    |
| API documentation              | `API_DOCUMENTATION.md`                |

---

## 20. Security Notes

The following files should never be committed:

```text
.env
.env.*
node_modules/
logs/
coverage/
```

The repository includes `.env.example` to show the required environment variables without exposing sensitive credentials.

---

## 21. Documentation

Additional documentation:

* **API Documentation:** `API_DOCUMENTATION.md`
* **Architecture Diagram:** `architecture.png`

---

## 22. Conclusion

This project demonstrates a production-oriented microservices architecture with a dedicated API Gateway, User Service, and Notification Service.

The system separates synchronous client-facing HTTP communication from asynchronous internal event-driven communication.

Using NATS JetStream provides reliable messaging through persistence, acknowledgements, durable consumers, and message redelivery.

The architecture is designed to be secure, scalable, fault-tolerant, and loosely coupled.
