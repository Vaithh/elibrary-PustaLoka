// Membuat backend/.env dari .env.example dengan secret acak, atau merotasi JWT_SECRET.
//   npm run env:init                 -> buat .env baru (menolak menimpa .env yang sudah ada)
//   npm run env:init -- --rotate     -> ganti HANYA JWT_SECRET pada .env yang ada (semua sesi login lama tidak berlaku)
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';

const examplePath = new URL('../.env.example', import.meta.url);
const envPath = new URL('../.env', import.meta.url);
const rotate = process.argv.includes('--rotate');

const secret = (bytes) => randomBytes(bytes).toString('hex');
const setVar = (text, key, value) => {
  const re = new RegExp(`^${key}=.*$`, 'm');
  return re.test(text) ? text.replace(re, `${key}=${value}`) : `${text.replace(/\s*$/, '')}\n${key}=${value}\n`;
};

if (rotate) {
  if (!existsSync(envPath)) {
    console.error('.env belum ada. Jalankan `npm run env:init` tanpa --rotate.');
    process.exit(1);
  }
  await writeFile(envPath, setVar(await readFile(envPath, 'utf8'), 'JWT_SECRET', secret(48)));
  console.log('JWT_SECRET diganti. Restart server; semua token login lama menjadi tidak valid.');
} else {
  if (existsSync(envPath)) {
    console.error('.env sudah ada, tidak ditimpa. Pakai --rotate untuk mengganti JWT_SECRET saja.');
    process.exit(1);
  }
  let text = await readFile(examplePath, 'utf8');
  text = setVar(text, 'JWT_SECRET', secret(48));
  text = setVar(text, 'DB_PASSWORD', secret(24));
  text = setVar(text, 'DB_MIGRATE_PASSWORD', secret(24));
  await writeFile(envPath, text, { mode: 0o600 });
  console.log('.env dibuat dengan JWT_SECRET dan password DB acak.');
  console.log('Berikutnya: npm run db:setup-users  ->  npm run db:reset');
}
