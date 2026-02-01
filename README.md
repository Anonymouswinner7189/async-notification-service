# Async Notification Service

A production-style **asynchronous email/notification service** built with **Node.js, TypeScript, BullMQ, Redis, and Express**. The system decouples request handling from email delivery using message queues, supports retries with backoff, dead-letter handling, rate limiting, structured logging, and observability via Bull Board.

---

## 🏗️ High-Level Architecture

```
Client
  │
  │  POST /notify
  ▼
Express API
  │  (Rate limited, logged)
  ▼
BullMQ Queue (notifications)
  │
  │  Async job processing
  ▼
Notification Worker
  │
  ├─ sendEmail (Nodemailer)
  │
  └─ On permanent failure
        ▼
   Dead Letter Queue (failed-queue)
```

---

## ✨ Key Features

- **Asynchronous processing** using BullMQ + Redis
- **Retry mechanism** with exponential backoff
- **Dead Letter Queue (DLQ)** for permanently failed jobs
- **Rate limiting** to protect the API
- **Structured logging** across API and workers
- **Job status tracking** via REST API
- **Bull Board dashboard** for queue observability

---

## 🧩 Tech Stack

- **Node.js + TypeScript** – core runtime and type safety
- **Express** – REST API
- **BullMQ** – job queue and workers
- **Redis** – queue backend
- **Nodemailer** – email delivery
- **Bull Board** – queue monitoring UI

---

## ⚙️ Environment Variables

```env
PORT=3000

REDIS_HOST=127.0.0.1
REDIS_PORT=6379

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

> Gmail requires an **App Password**, not your main account password.

---

## 🧠 Design Decisions

- **Queue-based architecture** for resilience and scalability
- **DLQ pattern** for operational debugging
- **No synchronous email sending** to avoid request blocking
- **Minimal dependencies** to keep the system lightweight

---

## 📈 Possible Future Enhancements

- Notification templates
- Multi-channel notifications (SMS / Push)
- Admin API to retry failed jobs
- Metrics via Prometheus
- Authentication for Bull Board
- Kubernetes deployment
