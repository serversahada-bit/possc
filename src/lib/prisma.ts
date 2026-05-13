import "server-only";
import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const getDbConfig = () => {
  if (process.env.DATABASE_URL) {
    const url = new URL(process.env.DATABASE_URL);
    // Force 127.0.0.1 instead of localhost to prevent IPv6 timeout issues on Windows XAMPP
    const host = url.hostname === 'localhost' ? '127.0.0.1' : url.hostname;
    return {
      host: host,
      user: url.username || "root",
      password: url.password || undefined,
      database: url.pathname.slice(1),
      port: Number(url.port || 3306),
      connectionLimit: 5,
    };
  }

  return {
    host: process.env.DATABASE_HOST || "localhost",
    user: process.env.DATABASE_USER || "root",
    password: process.env.DATABASE_PASSWORD || undefined,
    database: process.env.DATABASE_NAME || "pos_db",
    port: Number(process.env.DATABASE_PORT ?? 3306),
    connectionLimit: 5,
  };
};

const adapter = new PrismaMariaDb(getDbConfig());

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
