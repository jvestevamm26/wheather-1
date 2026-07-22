const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { handleChat } = require("./api/chat");

loadEnv(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "POST" && req.url === "/api/chat") {
      const body = await readJson(req);
      const [status, result] = await handleChat(body.question);
      return sendJson(res, status, result);
    }
    if (req.method === "GET") return serveStatic(req, res);
    sendJson(res, 405, { error: "Method not allowed" });
  } catch (error) {
    if (!error.status) console.error(error);
    sendJson(res, error.status || 500, { error: error.status ? error.message : "Something went wrong. Please try again." });
  }
});

function serveStatic(req, res) {
  const route = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  const file = path.resolve(PUBLIC_DIR, `.${route}`);
  const relative = path.relative(PUBLIC_DIR, file);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return sendJson(res, 403, { error: "Forbidden" });
  fs.readFile(file, (error, data) => {
    if (error) return sendJson(res, 404, { error: "Not found" });
    const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      if (body.length > 10_000) return;
      body += chunk;
      if (body.length > 10_000) rejectHttp(reject, 413, "Request is too large.");
    });
    req.on("end", () => {
      if (body.length > 10_000) return;
      try { resolve(JSON.parse(body || "{}")); }
      catch { rejectHttp(reject, 400, "Invalid JSON."); }
    });
    req.on("error", reject);
  });
}

function rejectHttp(reject, status, message) {
  reject(Object.assign(new Error(message), { status }));
}

function sendJson(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(value));
}

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
  }
}

if (require.main === module) server.listen(PORT, () => console.log(`Weather AI running at http://localhost:${PORT}`));

module.exports = { server };
