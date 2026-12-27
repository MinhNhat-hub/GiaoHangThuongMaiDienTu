import { readFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';

const CONTENT_TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

// Checks whether a request belongs to the API rather than the built client.
export function isApiRequest(url = '/'): boolean {
  return /^\/api(?:[/?]|$)/.test(url);
}

// Decodes the request path, returning undefined when it is malformed.
function decodePathname(url = '/'): string | undefined {
  try {
    const pathname = decodeURIComponent(url.split('?')[0]);
    return pathname.includes('\0') ? undefined : pathname;
  } catch {
    return undefined;
  }
}

// Reads a file, returning undefined when it does not exist or is a folder.
async function readFileIfExists(filePath: string): Promise<Buffer | undefined> {
  try {
    return await readFile(filePath);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT' || code === 'EISDIR' || code === 'ENOTDIR') {
      return undefined;
    }
    throw error;
  }
}

// Sends a plain text status response.
function sendText(res: ServerResponse, status: number, text: string): void {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(text);
}

// Serves the built client, falling back to the app page for client-side routes.
export async function handleStaticRequest(
  req: IncomingMessage,
  res: ServerResponse,
  clientDir: string
): Promise<void> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendText(res, 405, 'Method not allowed');
    return;
  }

  const pathname = decodePathname(req.url);
  if (pathname === undefined) {
    sendText(res, 400, 'Bad request');
    return;
  }

  const root = path.resolve(clientDir);
  const requested = path.resolve(root, `.${path.sep}${pathname}`);
  const isInsideRoot = requested.startsWith(root + path.sep);
  const asset = isInsideRoot ? await readFileIfExists(requested) : undefined;
  if (!asset && path.extname(pathname)) {
    sendText(res, 404, 'Not found');
    return;
  }

  const content = asset ?? (await readFile(path.join(root, 'index.html')));
  const extension = asset ? path.extname(requested).toLowerCase() : '.html';
  res.writeHead(200, {
    'Content-Type': CONTENT_TYPES[extension] ?? 'application/octet-stream',
    'Content-Length': content.length,
    'Cache-Control': pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(req.method === 'HEAD' ? undefined : content);
}
