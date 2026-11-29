import { getEnv } from 'waku/server';
import { Counter } from '../components/counter.js';

export default async function HomePage() {
  return (
    <div>
      <h1>Vite Plugin Home</h1>
      <p data-testid="server-public-env">
        server-public-env:{import.meta.env.WAKU_PUBLIC_GREETING}
      </p>
      <p data-testid="server-secret-env">
        server-secret-env:{getEnv('SECRET_SERVER_VALUE') ?? 'missing'}
      </p>
      <Counter />
    </div>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
