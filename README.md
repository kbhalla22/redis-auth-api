# Redis Auth API

## Overview

This project implements a **RESTful JSON authentication API** using **Node.js** and **Redis**.  
It provides secure endpoints for **user registration** and **login authentication** with a strong focus on:

- **Speed** (Redis in-memory storage)
- **Security** (Argon2id hashing, strong password enforcement, rate limiting)

This API is designed for **internal services**, but can be extended for public-facing use (JWT, OAuth2, sessions).

---

## Features

- **User registration** with unique usernames
- **Password strength enforcement** using [zxcvbn](https://github.com/dropbox/zxcvbn)
- **Passwords stored securely** with [Argon2id](https://github.com/ranisalt/node-argon2)
- **User login** with Redis-backed fail counters and brute-force protection
- **Rate limiting** (per IP and per username)
- **Security headers** via [Helmet](https://helmetjs.github.io/)
- **Structured logging** with [Pino](https://getpino.io/)
- **Healthcheck endpoint** for monitoring
- **Modular code structure** (controllers, services, middlewares, utils)

---

## Folder Structure
src/
├─ server.js # Entry point
├─ app.js # Express setup, routes, middleware
├─ config/ # Environment variables
├─ routes/ # Route definitions
├─ controllers/ # Request/response handling
├─ services/ # Redis + password hashing
├─ middlewares/ # Rate limiting, error handling
└─ utils/ # Validators, helpers


---

## Installation

### Prerequisites
- Node.js 18+  
- Redis 7+ (local or Docker)

### Setup

```bash
git clone <repo-url>
cd redis-auth-api
npm install

# Start Redis (Docker example)
docker run -p 6379:6379 --name redis -d redis:7-alpine

# Start API
npm run dev   # with nodemon
npm start     # production

Example CURL commands

#Register a new user
curl -i -X POST http://localhost:8080/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"karan.bhalla","password":"Th1sIs@Str0ngPassphrase!"}'

#Login with correct password
curl -i -X POST http://localhost:8080/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"karan.bhalla","password":"Th1sIs@Str0ngPassphrase!"}'

#Login with Wrong password
curl -i -X POST http://localhost:8080/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"karan.bhalla","password":"wrongpassword"}'

#Security Measures
Argon2id password hashing
Password complexity check with zxcvbn
Username uniqueness enforced in Redis
Brute-force protection: fail counters + per-username rate limiter
Global IP rate limiting
Secure HTTP headers with Helmet
Centralized JSON error handling


