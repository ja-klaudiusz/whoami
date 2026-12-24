// Serves the exported site the way a static host does: `node scripts/server.mts <port>`.
import { readFile, stat } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { extname, join, resolve, sep } from "node:path";

const root = resolve("out");

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

async function isFile(path: string) {
  return (await stat(path).catch(() => undefined))?.isFile() ?? false;
}

// A path that leaves the export, such as `/../package.json`, is answered like any missing page.
async function findFile(address: string) {
  const path = resolve(root, `.${decodeURIComponent(new URL(address, "http://localhost").pathname)}`);

  if (path !== root && !path.startsWith(root + sep)) return undefined;
  for (const file of [path, join(path, "index.html")]) if (await isFile(file)) return file;

  return undefined;
}

/**
 * Starts the server on the port, or on any free one for port 0. It listens on 127.0.0.1 and not on
 * `localhost`, which has two addresses, so that a browser cannot try the one nobody listens on.
 */
export async function startServer(port: number) {
  // Read before the server starts, so that a missing build stops it at once and names the file.
  const notFoundPage = await readFile(join(root, "404.html"));

  const respond = async (request: IncomingMessage, response: ServerResponse) => {
    // An address that cannot be read, such as `/%`, is a missing page too.
    const file = await findFile(request.url ?? "/").catch(() => undefined);

    if (!file) {
      response.writeHead(404, { "content-type": contentTypes[".html"] });
      response.end(notFoundPage);

      return;
    }

    response.writeHead(200, { "content-type": contentTypes[extname(file)] ?? "application/octet-stream" });
    response.end(await readFile(file));
  };

  const server = createServer((request, response) => void respond(request, response));

  await new Promise<void>((started) => server.listen(port, "127.0.0.1", started));

  return server;
}

if (import.meta.main) await startServer(Number(process.argv[2]));
