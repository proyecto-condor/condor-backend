import { describe, expect, it } from 'vitest';
import { getApiConfig } from './api-config';

const DATABASE_URL = 'postgres://condor@localhost:5432/condor';

describe('getApiConfig', () => {
  it('defaults to localhost:4300, no base path and the judare.com origin', () => {
    expect(getApiConfig({ DATABASE_URL })).toEqual({
      port: 4300,
      host: '127.0.0.1',
      databaseUrl: DATABASE_URL,
      basePath: '',
      corsOrigins: ['https://judare.com'],
    });
  });

  it('reads every setting from the environment', () => {
    const config = getApiConfig({
      DATABASE_URL,
      PORT: '4400',
      HOST: '0.0.0.0',
      BASE_PATH: '/condor/api',
      CORS_ORIGINS: 'https://judare.com, http://localhost:5173',
    });

    expect(config).toMatchObject({
      port: 4400,
      host: '0.0.0.0',
      basePath: '/condor/api',
      corsOrigins: ['https://judare.com', 'http://localhost:5173'],
    });
  });

  it('fails fast without a database URL', () => {
    expect(() => getApiConfig({})).toThrow(/invalid configuration: databaseUrl/);
  });

  it('never echoes the database URL, which carries the password', () => {
    expect(() => getApiConfig({ DATABASE_URL: 'mysql://user:s3cret@host/db' })).toThrow(
      /^(?!.*s3cret)/s
    );
  });

  it.each([
    ['a port out of range', { PORT: '70000' }, /port/],
    ['a base path with a trailing slash', { BASE_PATH: '/condor/api/' }, /basePath/],
    ['an origin with a path', { CORS_ORIGINS: 'https://judare.com/condor' }, /corsOrigins/],
    ['an origin that is not http(s)', { CORS_ORIGINS: 'ftp://judare.com' }, /corsOrigins/],
  ])('rejects %s', (_name, env, message) => {
    expect(() => getApiConfig({ DATABASE_URL, ...env })).toThrow(message);
  });
});
