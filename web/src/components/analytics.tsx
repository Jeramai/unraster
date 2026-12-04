'use client';

import { useEffect } from 'react';

const BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';
const TOKEN = 'fcb789695e5a46a18a10898b4ce11e8c';
// The token belongs to this host only; dev servers, e2e runs and forks stay out of the numbers.
const HOST = 'unraster.app';

export function Analytics() {
  useEffect(() => {
    if (location.hostname !== HOST || document.querySelector(`script[src="${BEACON_SRC}"]`)) return;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = BEACON_SRC;
    script.dataset.cfBeacon = JSON.stringify({ token: TOKEN });
    document.body.append(script);
  }, []);
  return null;
}
