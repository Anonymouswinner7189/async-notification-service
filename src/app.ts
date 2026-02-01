import express from "express";
import "./config/env";
import { notificationQueue } from "./queue/notification.queue";
import rateLimiter from "./utils/rate.limiter";
import serverAdapter from "./utils/bullboard";
import { logger } from "./utils/logger";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimiter);
app.use("/admin/queues", serverAdapter.getRouter());

app.post("/notify", async (req, res) => {
  const { to, subject, text } = req.body;
  logger.info("Incoming notification request", { to, subject, ip: req.ip });
  try {
    const job = await notificationQueue.add(
      "send-email",
      { to, subject, text },
      {
        delay: 5000,
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 },
      }
    );
    logger.info("Notification job added to queue", { jobId: job.id });
    res
      .status(200)
      .send(`Notification job added to the queue, jobId: ${job.id}`);
  } catch (error: any) {
    logger.error("Failed to enqueue notification job", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).send("Failed to enqueue notification job");
  }
});

app.get("/status/:id", async (req, res) => {
  const jobId = req.params.id;
  logger.info("Job status requested", { jobId, ip: req.ip });
  try {
    const job = await notificationQueue.getJob(jobId);
    if (!job) {
      logger.warn("Job not found", { jobId });
      return res.status(404).send("Job not found");
    }

    const status = await job.getState();
    logger.info("Job status retrieved", { jobId, status });
    res.status(200).json({ jobId: job.id, status });
  } catch (error: any) {
    logger.error("Failed to fetch job status", {
      jobId,
      error: error.message,
      stack: error.stack,
    });
    res.status(500).send("Failed to fetch job status");
  }
});

app.listen(PORT, () => {
  logger.info("Server started", { port: PORT });
});
