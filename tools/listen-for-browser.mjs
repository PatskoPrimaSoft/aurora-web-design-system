import { randomInt } from 'node:crypto';
import { once } from 'node:events';

// An OS-assigned port can be browser-blocked (e.g. 5061 on Windows).
// Bind the actual server in the dynamic/private range and retry a busy or reserved port.
export async function listenForBrowser(server, port = 0) {
  for (let attempt = 1; ; attempt++) {
    try {
      server.listen(port || randomInt(49152, 65536), '127.0.0.1');
      await once(server, 'listening');
      return;
    } catch (error) {
      if (port !== 0 || attempt >= 16 || !['EADDRINUSE', 'EACCES'].includes(error.code)) throw error;
    }
  }
}
