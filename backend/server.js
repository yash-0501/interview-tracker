// Static file server + dispatcher for the REST API defined in routes.js.

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const ROUTES = require("./routes");

const PORT = process.env.PORT || 5173;
const FRONTEND_ROOT = path.join(__dirname, "..", "frontend");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

function sendJson(res, status, obj) {
  send(res, status, JSON.stringify(obj), { "Content-Type": "application/json" });
}

function serveStatic(res, pathname) {
  const filePath = path.join(FRONTEND_ROOT, pathname === "/" ? "index.html" : pathname);
  if (!filePath.startsWith(FRONTEND_ROOT)) return send(res, 403, "Forbidden");
  fs.readFile(filePath, (err, content) => {
    if (err) return send(res, 404, "Not found");
    send(res, 200, content, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
  });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);

  if (pathname.startsWith("/api/")) {
    const route = ROUTES.find((r) => r.method === req.method && r.pattern.test(pathname));
    if (!route) return sendJson(res, 404, { error: "No such route" });
    try {
      const body = req.method === "POST" || req.method === "PATCH" ? await readJsonBody(req) : {};
      const result = route.handler(pathname.match(route.pattern), body);
      return sendJson(res, 200, result);
    } catch (e) {
      const status = e && e.status ? e.status : 400;
      return sendJson(res, status, { error: (e && e.message) || "Bad request" });
    }
  }

  if (req.method === "GET") return serveStatic(res, pathname);
  send(res, 405, "Method not allowed");
});

server.listen(PORT, () => {
  console.log(`Interview prep tracker running at http://localhost:${PORT}`);
});
