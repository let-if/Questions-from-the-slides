// import express from "express";
// import cors from "cors";
// import helmet from "helmet";
// import morgan from "morgan";
// import routes from "./routes/index.js";
// import { apiLimiter } from "./middlewares/rateLimit.middleware.js";
// import { errorHandler, notFound } from "./middlewares/error.middleware.js";

// const app = express();

// app.use(helmet());
// app.use(cors());
// app.use(express.json({ limit: "1mb" }));
// app.use(morgan("dev"));
// app.use("/api/v1", apiLimiter, routes);

// app.use(notFound);
// app.use(errorHandler);

// export default app;
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes/index.js";
import { env } from "./config/env.js";
import { requireHttps } from "./middlewares/https.middleware.js";
import { apiLimiter } from "./middlewares/rateLimit.middleware.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const app = express();

app.disable("x-powered-by");
if (env.trustProxy > 0) app.set("trust proxy", env.trustProxy); // real client IPs for rate limiting

app.use(helmet());
app.use(requireHttps);

// Native apps send no Origin header, so CORS only matters for browsers.
// Development: open. Production: only the origins listed in CORS_ORIGINS.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (!env.isProduction) return callback(null, true);
      callback(null, env.corsOrigins.includes(origin));
    },
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(morgan(env.isProduction ? "combined" : "dev"));
app.use("/api/v1", apiLimiter, routes);

app.use(notFound);
app.use(errorHandler);

export default app;