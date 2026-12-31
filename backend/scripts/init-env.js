import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, '..');
const envPath = path.join(backendDir, '.env');
const examplePath = path.join(backendDir, '.env.example');

const isRotate = process.argv.includes('--rotate');
const randomHex = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');
const randomPass = () => crypto.randomBytes(18).toString('base64url');

const FALLBACK_TEMPLATE = `NODE_ENV=development
PORT=5000
TRUST_PROXY=0

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=elibrary
DB_USER=pustaloka_app
DB_PASSWORD=GANTI_PASSWORD_APP
DB_MIGRATE_USER=pustaloka_migrator
DB_MIGRATE_PASSWORD=GANTI_PASSWORD_MIGRATOR
DB_SSL=false
DB_SSL_CA=

JWT_SECRET=GANTI_DENGAN_STRING_ACAK_MINIMAL_32_KARAKTER
BCRYPT_ROUNDS=10

CORS_ORIGIN=http://localhost:5173

LOAN_DAYS=7
MAX_ACTIVE_LOANS=3
BLOCK_IF_OVERDUE=true
`;

function setEnvKey(content, key, value) {
  const pattern = new RegExp(`^${key}=.*$`, 'm');
  if (pattern.test(content)) {
    return content.replace(pattern, `${key}=${value}`);
  }
  return `${content.replace(/\n*$/, '\n')}${key}=${value}\n`;
}

if (isRotate) {
  if (!fs.existsSync(envPath)) {
    console.error('File backend/.env tidak ditemukan. Jalankan "npm run env:init" dulu.');
    process.exit(1);
  }
  let content = fs.readFileSync(envPath, 'utf8').replace(/\r\n/g, '\n');
  content = setEnvKey(content, 'JWT_SECRET', randomHex(32));
  fs.writeFileSync(envPath, content, 'utf8');
  console.log('JWT_SECRET berhasil dirotasi. Semua sesi login lama tidak berlaku.');
  process.exit(0);
}

if (fs.existsSync(envPath)) {
  console.log('File backend/.env sudah ada (tidak ditimpa). Gunakan "npm run env:init -- --rotate" untuk mengganti JWT_SECRET.');
  process.exit(0);
}

const rawTemplate = fs.existsSync(examplePath)
  ? fs.readFileSync(examplePath, 'utf8')
  : FALLBACK_TEMPLATE;

let content = rawTemplate.replace(/\r\n/g, '\n');
content = setEnvKey(content, 'JWT_SECRET', randomHex(32));
content = setEnvKey(content, 'DB_PASSWORD', randomPass());
content = setEnvKey(content, 'DB_MIGRATE_PASSWORD', randomPass());

fs.writeFileSync(envPath, content, 'utf8');
console.log('File backend/.env berhasil dibuat dengan JWT_SECRET dan password DB acak.');