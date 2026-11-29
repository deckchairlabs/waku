'use client';

import { useState } from 'react';
import { echoAction } from './actions.js';

export function Counter() {
  const [count, setCount] = useState(0);
  const [actionResult, setActionResult] = useState('none');

  return (
    <div>
      <p data-testid="count">count:{count}</p>
      <button
        type="button"
        data-testid="increment"
        onClick={() => setCount((c) => c + 1)}
      >
        Increment
      </button>
      <p data-testid="client-public-env">
        client-env:{import.meta.env.WAKU_PUBLIC_GREETING}
      </p>
      <button
        type="button"
        data-testid="run-action"
        onClick={async () => {
          const res = await echoAction(`clicks-${count}`);
          setActionResult(res);
        }}
      >
        Run Action
      </button>
      <p data-testid="action-result">{actionResult}</p>
    </div>
  );
}
