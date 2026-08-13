# API Documentation

## 1. Overview

This document describes the APIs exposed by the **API Gateway** of the Microservices-Based System.

The system consists of:

* **API Gateway** – Entry point for client requests
* **User Service** – Handles user-related operations and authentication
* **Notification Service** – Processes notification events
* **NATS JetStream** – Provides asynchronous communication between User Service and Notification Service

### Base URL

```text
http://localhost:4000
```

> The API Gateway runs on port `4000`. Make sure the configured port in your environment matches your local setup.

---

# 2. API Gateway

The API Gateway acts as the single entry point for client applications.

Client requests are received by the Gateway and forwarded to the appropriate backend service.

```text
Client
   |
   | HTTP
   v
API Gateway
   |
   +----> User Service
```

The API Gateway also provides request rate limiting and error handling.

---

# 3. Health Check

## GET `/health`

Checks whether the API Gateway is running.

### Request

```http
GET http://localhost:4000/health
```

### Response

**Status:** `200 OK`

```json
{
  "success": true,
  "service": "api-gateway",
  "message": "API Gateway is running"
}
```

### Purpose

This endpoint can be used by developers, monitoring systems, or deployment environments to verify that the API Gateway is available.

---

# 4. User Login

## POST `/users/login`

Authenticates an existing user through the User Service.

### Request

```http
POST http://localhost:4000/users/login
Content-Type: application/json
```

### Request Body

```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

### Processing Flow

```text
Client
  |
  | POST /users/login
  v
API Gateway
  |
  | Proxy request
  v
User Service
  |
  | Validate credentials
  |
  | Generate authentication token
  v
Response
```

### Successful Response

The exact response fields depend on the User Service implementation.

Example:

```json
{
  "success": true,
  "message": "Login successful",
  "token": "<JWT_TOKEN>"
}
```

### Possible Error Responses

#### Invalid credentials

**Status:** `401 Unauthorized`

```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

#### Validation error

**Status:** `400 Bad Request`

```json
{
  "success": false,
  "message": "Invalid request data"
}
```

---

# 5. User Service Routes

## `/users`

Requests beginning with `/users` are forwarded by the API Gateway to the User Service.

```text
Client
  |
  | /users/*
  v
API Gateway
  |
  | Proxy
  v
User Service
```

The User Service is responsible for:

* User registration
* User authentication
* User data management
* Request validation
* Authentication and authorization
* Publishing notification events

For the exact individual `/users` endpoints, refer to the route definitions implemented in the `user-services` source code.

---

# 6. Authentication

Authentication is handled by the User Service using JWT-based authentication.

After successful authentication, the client receives a JWT.

The token should be included in authenticated requests using the `Authorization` header.

### Authorization Header

```http
Authorization: Bearer <JWT_TOKEN>
```

### Example

```http
GET /users/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

> Only endpoints that require authentication should receive the JWT authorization header.

---

# 7. Inter-Service Communication

The User Service and Notification Service **do not communicate using REST APIs or WebSockets**.

Communication is performed asynchronously using **NATS JetStream**.

```text
                    HTTP
Client ────────────────> API Gateway
                            |
                            | HTTP
                            v
                       User Service
                            |
                            | Publish Event
                            v
                     NATS JetStream
                            |
                            | Subscribe
                            v
                  Notification Service
```

### Event Flow

When an operation in the User Service requires a notification:

1. User Service processes the request.
2. User Service publishes an event to NATS.
3. NATS JetStream stores the message.
4. Notification Service consumes the event.
5. Notification Service processes the notification.
6. Notification Service sends an acknowledgement after successful processing.

This provides asynchronous and decoupled communication between the services.

---

# 8. Message Reliability

NATS JetStream is used to provide reliable message delivery.

The system uses:

* Durable consumers
* Message acknowledgements
* Automatic redelivery
* Persistent message storage
* Failure handling

### Message Processing Flow

```text
User Service
     |
     | Publish
     v
NATS JetStream
     |
     | Deliver message
     v
Notification Service
     |
     +---- Processing successful
     |          |
     |          v
     |         ACK
     |
     +---- Processing failed
                |
                v
            Redelivery
```

If the Notification Service fails to acknowledge a message, JetStream can redeliver the message according to the configured consumer policy.

---

# 9. Security

The application implements security at multiple levels.

### API Security

* JWT-based authentication
* Request validation
* Rate limiting at the API Gateway
* Environment-based configuration
* Centralized error handling

### NATS Security

NATS credentials and connection configuration are stored using environment variables.

Sensitive credentials are **not hard-coded** in the source code.

Example:

```env
NATS_URL=...
NATS_USER=...
NATS_PASSWORD=...
```

Actual credentials must never be committed to GitHub.

---

# 10. Error Handling

The system handles errors using appropriate HTTP status codes and structured responses.

Common status codes include:

| Status Code | Meaning                            |
| ----------- | ---------------------------------- |
| `200`       | Request successful                 |
| `201`       | Resource created                   |
| `400`       | Invalid request / validation error |
| `401`       | Authentication required or invalid |
| `403`       | Access denied                      |
| `404`       | Resource not found                 |
| `409`       | Conflict                           |
| `429`       | Too many requests                  |
| `500`       | Internal server error              |
| `502`       | Backend service unavailable        |

---

# 11. API Gateway Rate Limiting

The API Gateway applies rate limiting to protect backend services from excessive requests.

When the configured request limit is exceeded, the Gateway returns an error similar to:

```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

The exact rate-limit configuration is controlled by the API Gateway implementation.

---

# 12. Service Ports

The default local development architecture is:

| Component            |                                     Port |
| -------------------- | ---------------------------------------: |
| API Gateway          |                                   `4000` |
| User Service         |                                   `3000` |
| Notification Service |                    Configured separately |
| NATS                 | Configured through environment variables |

> If different ports are configured in your `.env` files, use those configured values when running the application.

---

# 13. Testing

The APIs can be tested using tools such as:

* Postman
* cURL
* Browser for the health endpoint

### Health Check

```bash
curl http://localhost:4000/health
```

### Login

```bash
curl -X POST http://localhost:4000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "your-password"
  }'
```

---

# 14. Important Architecture Constraint

The project intentionally separates **external API communication** from **internal service communication**.

### External communication

```text
Client → API Gateway
```

Uses HTTP/REST.

### Internal event communication

```text
User Service → NATS JetStream → Notification Service
```

Uses asynchronous messaging.

Therefore:

> **User Service and Notification Service do not directly communicate through REST APIs or WebSockets.**

This satisfies the assignment requirement for asynchronous, broker-based inter-service communication.

---

# 15. Summary

The API Gateway provides a secure entry point to the backend system while the User Service and Notification Service remain loosely coupled.

The architecture provides:

* API Gateway routing
* JWT authentication
* Request validation
* Rate limiting
* Asynchronous NATS communication
* NATS JetStream persistence
* Durable consumers
* Message acknowledgements
* Message redelivery
* Failure handling
* Environment-based configuration
* Separation of responsibilities
