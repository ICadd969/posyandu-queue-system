import { createClient, type Client } from '@libsql/client';

let cachedClient: Client | null = null;

function resolveTursoConfig(): { url: string; authToken?: string; isLocalFallback: boolean } {
  const rawUrl = process.env.TURSO_DATABASE_URL?.trim();
  const rawToken = process.env.TURSO_AUTH_TOKEN?.trim();

  const isPlaceholder =
    !rawUrl ||
    rawUrl === 'libsql://your-database-name.turso.io' ||
    rawUrl.includes('your-database-name');

  if (isPlaceholder) {
    return {
      url: 'file:./turso/local.db',
      isLocalFallback: true,
    };
  }

  return {
    url: rawUrl,
    authToken: rawToken && !rawToken.includes('your-turso-auth-token') ? rawToken : undefined,
    isLocalFallback: rawUrl.startsWith('file:'),
  };
}

export function getTursoClient(): Client {
  if (!cachedClient) {
    const config = resolveTursoConfig();
    if (config.isLocalFallback && !process.env.TURSO_DATABASE_URL) {
      console.warn(
        '[Turso] TURSO_DATABASE_URL belum dikonfigurasi di .env.local, menggunakan database lokal file:./turso/local.db'
      );
    }
    cachedClient = createClient({
      url: config.url,
      authToken: config.authToken,
    });
  }
  return cachedClient;
}
