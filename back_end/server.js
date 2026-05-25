const http = require("http");
const { execSync } = require("node:child_process");
const dotenv = require("dotenv");
const connectDB = require("./config/Database");
const app = require("./App");
const { initializeRealtime } = require("./realtime/socketServer");
const { seedDevelopmentData } = require("./services/seedDevelopmentData");

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error("Missing DATABASE_URL in .env");
  process.exit(1);
}

const PORT = process.env.PORT || 5000;
const HEALTH_PATH = "/health";

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function probeRunningBackend() {
  return new Promise((resolve) => {
    const request = http.get(
      {
        hostname: "127.0.0.1",
        port: PORT,
        path: HEALTH_PATH,
        timeout: 1500,
      },
      (response) => {
        let body = "";

        response.on("data", (chunk) => {
          body += chunk;
        });

        response.on("end", () => {
          try {
            const payload = JSON.parse(body || "{}");
            resolve(response.statusCode === 200 && payload?.success === true);
          } catch (error) {
            resolve(false);
          }
        });
      }
    );

    request.on("timeout", () => {
      request.destroy();
      resolve(false);
    });

    request.on("error", () => {
      resolve(false);
    });
  });
}

function findProcessUsingPort(port) {
  try {
    if (process.platform === "win32") {
      const output = execSync(`netstat -ano -p TCP | findstr :${port}`, {
        stdio: ["ignore", "pipe", "ignore"],
      }).toString();

      const lines = output
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      for (const line of lines) {
        const parts = line.split(/\s+/);
        const localAddress = parts[1] || "";
        const state = parts[3] || "";
        const pid = Number(parts[4]);

        if (localAddress.endsWith(`:${port}`) && state.toUpperCase() === "LISTENING" && Number.isInteger(pid)) {
          return pid;
        }
      }

      return null;
    }

    const output = execSync(`lsof -ti tcp:${port}`, {
      stdio: ["ignore", "pipe", "ignore"],
    }).toString().trim();

    return output ? Number(output.split(/\r?\n/)[0]) : null;
  } catch (error) {
    return null;
  }
}

function pidExists(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return false;
  }
}

async function stopProcess(pid) {
  try {
    process.kill(pid);
  } catch (error) {
    if (error.code === "ESRCH") {
      return true;
    }
  }

  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (!pidExists(pid)) {
      return true;
    }

    await wait(250);
  }

  if (!pidExists(pid)) {
    return true;
  }

  if (process.platform === "win32") {
    try {
      execSync(`taskkill /PID ${pid} /T /F`, {
        stdio: ["ignore", "ignore", "ignore"],
      });
    } catch (error) {
      if (pidExists(pid)) {
        return false;
      }
    }

    for (let attempt = 0; attempt < 20; attempt += 1) {
      if (!pidExists(pid)) {
        return true;
      }

      await wait(250);
    }
  }

  return !pidExists(pid);
}

async function ensurePortReady() {
  const pid = findProcessUsingPort(PORT);
  if (!pid || pid === process.pid) {
    return;
  }

  const backendAlreadyRunning = await probeRunningBackend();
  if (!backendAlreadyRunning) {
    throw new Error(`Port ${PORT} is already in use by another process (PID ${pid}). Stop it or change PORT in .env.`);
  }

  console.log(`Existing backend detected on port ${PORT} (PID ${pid}). Restarting it...`);
  const stopped = await stopProcess(pid);
  if (!stopped) {
    throw new Error(`Unable to stop the existing backend process on port ${PORT} (PID ${pid}).`);
  }

  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (!findProcessUsingPort(PORT)) {
      return;
    }

    await wait(250);
  }

  throw new Error(`Port ${PORT} is still busy after stopping the previous backend instance.`);
}

async function handleListenError(error) {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. The automatic restart could not complete.`);
  } else {
    console.error("Unable to start backend", error);
  }

  process.exit(1);
}

async function startServer() {
  try {
    await ensurePortReady();
    await connectDB();
    await seedDevelopmentData();

    const server = http.createServer(app);
    server.once("error", (error) => {
      handleListenError(error);
    });

    server.listen(PORT, () => {
      initializeRealtime(server);
      console.log(`API ready on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start backend", error);
    process.exit(1);
  }
}

startServer();
