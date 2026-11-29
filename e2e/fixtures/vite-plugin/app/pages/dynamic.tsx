import { getEnv } from 'waku/server';

export default async function DynamicPage() {
  return (
    <div>
      <h1>Dynamic Page</h1>
      <p data-testid="dynamic-secret">
        dynamic-secret:{getEnv('SECRET_SERVER_VALUE') ?? 'missing'}
      </p>
    </div>
  );
}

export const getConfig = async () => {
  return {
    render: 'dynamic',
  } as const;
};
