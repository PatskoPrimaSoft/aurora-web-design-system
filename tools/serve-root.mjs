import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, relative, isAbsolute, sep } from "node:path";
import { listenForBrowser } from "./listen-for-browser.mjs";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};
export async function serveRoot(root) {
  const base = resolve(root);
  const responseFor = (requestUrl) => {
    try {
      const pathname = decodeURIComponent(
        new URL(requestUrl, "http://localhost").pathname,
      );
      const file = resolve(base, `.${pathname}`);
      const rel = relative(base, file);
      if (
        isAbsolute(rel) ||
        rel === ".." ||
        rel.startsWith(`..${sep}`) ||
        rel.includes(".git") ||
        rel.includes("node_modules")
      )
        return { status: 403, body: "" };
      return {
        status: 200,
        contentType: MIME[extname(file)] ?? "application/octet-stream",
        body: readFileSync(file),
      };
    } catch {
      return { status: 404, body: "" };
    }
  };
  const server = createServer((req, res) => {
    const response = responseFor(req.url);
    res.statusCode = response.status;
    if (response.contentType)
      res.setHeader("Content-Type", response.contentType);
    res.end(response.body);
  });
  await listenForBrowser(server);
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}
