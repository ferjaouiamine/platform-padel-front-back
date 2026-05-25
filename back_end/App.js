const express = require("express");

const app = express();

function parseConfiguredOrigins() {
  return String(process.env.CLIENT_URL || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function isAllowedOrigin(origin, configuredOrigins) {
  if (!origin) {
    return false;
  }

  if (configuredOrigins.includes(origin)) {
    return true;
  }

  try {
    const url = new URL(origin);
    return ["localhost", "127.0.0.1"].includes(url.hostname);
  } catch (error) {
    return false;
  }
}

app.use((req, res, next) => {
  const configuredOrigins = parseConfiguredOrigins();
  const requestOrigin = req.headers.origin;
  const fallbackOrigin = configuredOrigins[0] || "http://localhost:3000";

  if (requestOrigin && isAllowedOrigin(requestOrigin, configuredOrigins)) {
    res.header("Access-Control-Allow-Origin", requestOrigin);
  } else if (!requestOrigin) {
    res.header("Access-Control-Allow-Origin", fallbackOrigin);
  }

  res.header("Vary", "Origin");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  return next();
});

app.use(
  express.json({
    limit: "10mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

app.get("/", (req, res) => {
  res.json({ success: true, message: "API backend is alive" });
});

app.use("/api/auth", require("./Routes/routeauth"));
app.use("/api/users", require("./Routes/UserRoute"));
app.use("/api/terrains", require("./Routes/TerrainRoute"));
app.use("/api/cours", require("./Routes/CoursRoute"));
app.use("/api/reservations", require("./Routes/ReservationRoute"));
app.use("/api/absences", require("./Routes/AbsenceRoute"));
app.use("/api/messages", require("./Routes/MessageRoute"));
app.use("/api/notifications", require("./Routes/NotificationRoute"));
app.use("/api/dashboard", require("./Routes/DashboardRoute"));

app.get("/health", (req, res) => {
  res.json({ success: true, message: "Service is running" });
});

app.use((error, req, res, next) => {
  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Erreur serveur",
  });
});

module.exports = app;
