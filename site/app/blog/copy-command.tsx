'use client';

import { useEffect, useState } from 'react';

export default function CopyCommand({ command }: { command: string }) {
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(''), 3000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setStatus('Copied');
    } catch {
      setStatus('Select the commands below and copy them manually.');
    }
  }

  return (
    <div className="blog-command">
      <div className="command-bar">
        <span>Terminal</span>
        <span role="status">{status}</span>
        <button type="button" aria-label="Copy commands" title="Copy commands" onClick={copy}>
          <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {status === 'Copied' ? <path d="m4 12 5 5L20 6" /> : (
              <>
                <rect x="8" y="8" width="13" height="13" rx="2" />
                <path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1" />
              </>
            )}
          </svg>
        </button>
      </div>
      <pre><code>{command}</code></pre>
    </div>
  );
}
