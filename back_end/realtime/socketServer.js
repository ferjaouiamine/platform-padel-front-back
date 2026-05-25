const { WebSocketServer } = require("ws");
const jwt = require("jsonwebtoken");
const User = require("../Models/UserModel");

let socketServer;
const socketsByUserId = new Map();

function sendPayload(socket, payload) {
  if (!socket || socket.readyState !== 1) {
    return;
  }

  socket.send(JSON.stringify(payload));
}

function addSocket(userId, socket) {
  const key = String(userId);
  const current = socketsByUserId.get(key) || new Set();
  current.add(socket);
  socketsByUserId.set(key, current);
}

function removeSocket(userId, socket) {
  const key = String(userId);
  const current = socketsByUserId.get(key);
  if (!current) {
    return;
  }

  current.delete(socket);
  if (current.size === 0) {
    socketsByUserId.delete(key);
  }
}

async function resolveUserFromUpgrade(request) {
  const url = new URL(request.url, "http://localhost");
  const token = url.searchParams.get("token");

  if (!token) {
    return null;
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return User.findById(decoded.id);
}

function initializeRealtime(server) {
  if (socketServer) {
    return socketServer;
  }

  socketServer = new WebSocketServer({
    server,
    path: "/ws",
  });

  socketServer.on("connection", async (socket, request) => {
    try {
      const user = await resolveUserFromUpgrade(request);
      if (!user) {
        socket.close(1008, "Unauthorized");
        return;
      }

      const userId = String(user._id);
      addSocket(userId, socket);

      sendPayload(socket, {
        type: "connection:ready",
        payload: {
          userId,
          role: user.role,
        },
      });

      socket.on("close", () => {
        removeSocket(userId, socket);
      });
    } catch (error) {
      socket.close(1008, "Unauthorized");
    }
  });

  return socketServer;
}

function emitToUser(userId, type, payload) {
  const sockets = socketsByUserId.get(String(userId));
  if (!sockets) {
    return;
  }

  for (const socket of sockets) {
    sendPayload(socket, { type, payload });
  }
}

function emitToUsers(userIds, type, payload) {
  [...new Set(userIds.filter(Boolean).map(String))].forEach((userId) => {
    emitToUser(userId, type, payload);
  });
}

module.exports = {
  emitToUser,
  emitToUsers,
  initializeRealtime,
};
