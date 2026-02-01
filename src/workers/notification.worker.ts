import { Worker } from "bullmq";
import { redis } from "../utils/redis";
import { sendEmail } from "../service/email.service";
import { failedQueue } from "../queue/dead.queue";
import { logger } from "../utils/logger";

const worker = new Worker(
  "notifications",
  async (job) => {
    const { to, subject, text } = job.data;
    logger.info("Processing notification job", { jobId: job.id });
    await sendEmail(to, subject, text);
    logger.info("Notification sent", { jobId: job.id });
  },
  {
    connection: redis,
    concurrency: 5,
  }
);

worker.on("completed", (job) => {
  logger.info("Job completed successfully", { jobId: job.id });
});

worker.on("failed", async (job, err) => {
  logger.error("Job failed", {
    jobId: job?.id,
    error: err.message,
    stack: err.stack,
  });
  await failedQueue.add("failed-notification", job?.data);
  logger.warn("Job moved to dead-letter queue", { jobId: job?.id });
});

worker.on("error", (err) => {
  logger.error("Worker internal error", {
    error: err.message,
    stack: err.stack,
  });
});

logger.info("Notification worker started and listening for jobs");
