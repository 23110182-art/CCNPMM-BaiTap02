const redis = require("redis");

const redisClient = redis.createClient({
  url: process.env.REDIS_URL || "redis://127.0.0.1:6379",
});

redisClient.on("connect", () => {
  console.log("Redis connected");
});

redisClient.on("error", (err) => {
  console.error("[Redis error]", err.message);
  // Không throw — Redis failure không nên crash toàn bộ app
});

redisClient.connect().catch((err) => {
  console.error("[Redis connection error]", err.message);
});

module.exports = redisClient;
