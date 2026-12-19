# Addis Eats API

- Addis Eats is a RESTful backend API developed using NestJS and TypeScript to manage operations of an online restaurant food ordering system.

- The system provides API endpoints for managing restaurants and food orders. Customers can browse available dishes and place and manage their orders. Staff can manage menu items, oversee customer orders, and perform administrative operations. Restaurants manage their own dishes and accept or refuse orders placed with them. Couriers deliver orders.

- The application implements authentication and authorization using JSON Web Tokens (JWT), role- based and ownership-based access control, request validation, centralized error handling and logging. It also incorporates additional backend capabilities, including file uploads, email notifications, WebSocket-based real-time updates and AI integration.

- The application uses in-memory storage for managing application data. API endpoints are tested using Postman

## Environment variables

Create a `.env` file inside `addis-eats-api`, copy the keys found in `.env.example` to it and fill in your values.

## How to install and run

Clone the repository to your machine, open a terminal on `addis-eats-api` and run `npm install` to install dependencies. Then run `npm run start` or `npm run start:dev` to start the server.

## Endpoints

Base URL: http://localhost:3000/api/v1

- POST /auth/register
- POST /auth/login
- GET /auth/me
- POST /auth/refresh
- POST /auth/logout
- GET /restaurants
- GET /restaurants/:id
- POST /restaurants
- POST /restaurants/:id/image
- GET /dishes
- GET /dishes/:id
- POST /dishes
- GET /orders
- GET /orders/:id
- POST /orders
- DELETE /orders/:id
- PATCH /orders/:id

#### Websocket

- http://localhost:3001/orders

## Security

- POST /auth/register\
  Threat: invalid json format\
  Stopped by: using a dto for validation

- POST /auth/login\
  Threat: invalid json format\
  Stopped by: using a dto for validation

- GET /auth/me\
  Threat: unprotected route\
  Stopped by: jwt authentication guard

- POST /auth/refresh\
  Threat: invalid json shape and invalid refresh token\
  Stopped by: using dto and verifying the token

- POST /auth/logout\
  Threat: unauthenticated user accessing endpoint\
  Stopped by: authentication guard

- GET /restaurants\
  Threat: dos\
  Stopped by: rate limiter

- GET /restaurants/:id\
  Threat: dos\
  Stopped by: rate limiter

- POST /restaurants\
  Threats: unaunthenticated access, unauthorized actions\
  Stopped by: authentication guard, role check

- POST /restaurants/:id/image\
  Threats: unaunthenticated access, unauthorized actions, large files, malicious files\
  Stopped by: authentication guard, role check, file size limit, mime check, processing files before storage

- GET /dishes\
  Threat: dos\
  Stopped by: rate limiter

- GET /dishes/:id\
  Threat: dos\
  Stopped by: rate limiter

- POST /dishes\
  Threats: unaunthenticated access, unauthorized actions\
  Stopped by: authentication guard, role check

- GET /orders\
  Threats: unaunthenticated access, unauthorized actions\
  Stopped by: authentication guard, role check

- GET /orders/:id\
  Threats: unaunthenticated access, unauthorized actions, broken access control\
  Stopped by: authentication guard, role check, policy enforcement

- POST /orders\
  Threats: unaunthenticated access, unauthorized actions, creating an order for a closed or non-existent restaurant\
  Stopped by: authentication guard, role check, business rule enforcement

- DELETE /orders/:id\
  Threats: unaunthenticated access, unauthorized actions, broken access control, business rule violations\
  Stopped by: authentication guard, role check, policy enforcement, business rule enforcement

- PATCH /orders/:id\
  Threats: unaunthenticated access, unauthorized actions, broken access control, business rule violations\
  Stopped by: authentication guard, role check, policy enforcement, business rule enforcement

#### Websocket

- http://localhost:3001/orders

  Threats: unaunthenticated access, unauthorized actions, broken access control\
  Stopped by: authentication, policy enforcement
