// Local preview only. Netlify serves public/ and receives inquiries on the live site.
import { createServer } from "node:http";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(root, "public");
const inbox = resolve(root, ".local");
const port = Number(process.env.PORT || 4173);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".jpg": "image/jpeg", ".woff": "font/woff", ".txt": "text/plain" };

async function receiveInquiry(request, response) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 48_000) return response.writeHead(413).end();
    chunks.push(chunk);
  }
  const form = new URLSearchParams(Buffer.concat(chunks).toString());
  if (form.get("website")) return response.writeHead(204).end();
  const entry = { received: new Date().toISOString() };
  for (const [field, limit] of [["name", 100], ["email", 254], ["location", 160], ["message", 3000]]) {
    entry[field] = (form.get(field) || "").trim();
    if (!entry[field] || entry[field].length > limit) return response.writeHead(400).end();
  }
  if (form.get("form-name") !== "project-inquiry" || !/^[^\s@]+@[^\s@]+$/.test(entry.email)) {
    return response.writeHead(400).end();
  }
  await mkdir(inbox, { recursive: true });
  await appendFile(resolve(inbox, "inquiries.jsonl"), JSON.stringify(entry) + "\n", "utf8");
  response.writeHead(204).end();
}

createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, "http://localhost").pathname;
    if (request.method === "POST" && pathname === "/") {
      if (!request.headers["content-type"]?.startsWith("application/x-www-form-urlencoded")) {
        return response.writeHead(415).end();
      }
      return await receiveInquiry(request, response);
    }
    if (request.method !== "GET" && request.method !== "HEAD") return response.writeHead(405).end();
    const filename = resolve(publicDir, "." + (pathname === "/" ? "/index.html" : decodeURIComponent(pathname)));
    if (!filename.startsWith(publicDir + sep)) return response.writeHead(404).end();
    const contents = await readFile(filename);
    response.writeHead(200, { "Content-Type": types[extname(filename)] || "application/octet-stream" });
    response.end(request.method === "HEAD" ? undefined : contents);
  } catch (error) {
    const missing = error.code === "ENOENT" || error.code === "EISDIR" || error.code === "ENOTDIR";
    response.writeHead(missing ? 404 : 500).end();
  }
}).listen(port, "127.0.0.1", () => console.log("Studio Aarav is running at http://127.0.0.1:" + port));
