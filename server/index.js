// Main server entry point for the Face-Voting-System
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";
import { registerRoutes } from "./routes.js";
import { connectToDatabase } from "./db.js";
import { serveStatic } from "./static.js";
import { createServer } from "http";

const app = express();
const httpServer = createServer(app);

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

const isProduction = process.env.NODE_ENV === "production";

// CSP directives
const cspDirectives = {
  defaultSrc: ["'self'"],
  styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"], // Allow Google Fonts stylesheets
  scriptSrc: ["'self'"],
  imgSrc: ["'self'", "data:", "https:"],
  // Allow connecting to self and for the Vite HMR websocket
  connectSrc: ["'self'"],
  // Allow fonts from Google Fonts
  fontSrc: ["'self'", "https://fonts.gstatic.com"],
};

if (!isProduction) {
  cspDirectives.scriptSrc.push("'unsafe-inline'");
  cspDirectives.connectSrc.push("ws:");
}

app.use(
  helmet({
    contentSecurityPolicy: { directives: cspDirectives },
  }),
);

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || "http://localhost:5001",
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

app.use(express.urlencoded({ extended: false }));

// General rate limiter
const generalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: "Too many requests from this IP, please try again later."
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Stricter rate limiting for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 auth attempts per windowMs
  message: {
    error: "Too many authentication attempts, please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(generalLimiter);

export function log(message, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (res.statusCode >= 400) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    await connectToDatabase();
    await registerRoutes(httpServer, app, authLimiter);

    app.use("/api/*", (req, res) => {
      res.status(404).json({ message: `API endpoint not found: ${req.method} ${req.originalUrl}` });
    });

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (process.env.NODE_ENV === "production") {
      serveStatic(app);
    } else {
      const { setupVite } = await import("./vite.js");
      await setupVite(httpServer, app);
    }

    app.use((err, _req, res, _next) => {
      let normalizedErr = err;
      if (!err || typeof err !== 'object') {
        normalizedErr = new Error(err ? String(err) : 'Unknown error');
      }
      const status = normalizedErr.status || normalizedErr.statusCode || 500;
      
      // Always log the full error with stack trace
      log(`Error handled: ${normalizedErr.stack || normalizedErr.message || String(normalizedErr)}`, "error-handler");

      // Check if headers were already sent to avoid double-response errors
      if (res.headersSent) {
        return _next(normalizedErr);
      }

      // Sanitize error message in production
      const message = process.env.NODE_ENV === 'production' 
        ? "Internal Server Error" 
        : (normalizedErr.message || String(normalizedErr) || "Internal Server Error");

      res.status(status).json({ message });
    });

    // ALWAYS serve the app on the port specified in the environment variable PORT
    // Other ports are firewalled. Default to 5000 if not specified.
    // this serves both the API and the client.
    // It is the only port that is not firewalled.
    const port = parseInt(process.env.PORT || "5000", 10);
    if (Number.isNaN(port)) {
      log("Invalid PORT environment variable. Must be a valid number.", "startup");
      process.exit(1);
    }

    httpServer.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        log(`Error: Port ${port} is already in use.`, "startup");
        log("Please stop the other process or use a different port via the PORT environment variable.", "startup");
        process.exit(1);
      } else {
        log(`An error occurred during server startup: ${err}`, "startup");
        process.exit(1);
      }
    });

    httpServer.listen({ port, host: "0.0.0.0" }, () => {
      log(`serving on port ${port}`);
    });
  } catch (err) {
    log(`Failed to start server: ${err}`, "startup");
    process.exit(1);
  }
})();
