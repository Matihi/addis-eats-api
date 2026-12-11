# Addis Eats API

- Addis Eats is a RESTful backend API developed using NestJS and TypeScript to manage operations of an online restaurant food ordering system.

- The system provides API endpoints for managing restaurants and food orders. Customers can browse available dishes and place and manage their orders. Staff can manage menu items, oversee customer orders, and perform administrative operations. Restaurants manage their own dishes and accept or refuse orders placed with them. Couriers deliver orders.

- The application implements authentication and authorization using JSON Web Tokens (JWT), role- based and ownership-based access control, request validation, centralized error handling and logging. It also incorporates additional backend capabilities, including file uploads, email notifications, WebSocket-based real-time updates and AI integration.

- The application uses in-memory storage for managing application data. API endpoints are tested using Postman

## Endpoints

Base URL: http://localhost:3000/api/v1

- POST /auth/register
- POST /auth/login

## Security

- POST /auth/register\
  Threat: invalid json format\
  Stopped by: using a dto for validation

- POST /auth/login\
  Threat: invalid json format\
  Stopped by: using a dto for validation
