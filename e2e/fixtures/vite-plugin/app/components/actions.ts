'use server';

import { getEnv } from 'waku/server';

export async function echoAction(input: string) {
  return `action:${input}:${getEnv('SECRET_SERVER_VALUE') ?? 'missing'}`;
}
