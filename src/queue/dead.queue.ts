import { Queue } from "bullmq";
import { redis } from "../utils/redis";

export const failedQueue = new Queue("failed-notifications", {
  connection: redis,
});
