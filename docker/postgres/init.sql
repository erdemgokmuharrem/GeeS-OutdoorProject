-- PostgreSQL init script
-- Çalıştırılır: DB ilk oluşturulduğunda

-- pg_trgm uzantısı: trigram tabanlı full-text arama için
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- pgcrypto: güvenli UUID ve şifreleme için
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- uuid-ossp: UUID üretimi için (Prisma @default(uuid()) ile uyumlu)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
