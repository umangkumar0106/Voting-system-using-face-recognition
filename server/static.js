import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function serveStatic(app) {
  const distPath = path.resolve(__dirname, "../dist");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use(express.static(distPath));

  app.use("*", (req, res) => {
    // For unhandled API-like requests, send a JSON 404 to prevent client-side parsing errors.
    if (req.headers.accept && req.headers.accept.toLowerCase().includes("application/json")) {
      res.status(404).json({ message: `Endpoint not found: ${req.method} ${req.originalUrl}` });
      return;
    }

    // For all other requests, serve the SPA's entry point for client-side routing.
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
