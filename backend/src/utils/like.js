// Escape wildcard LIKE agar input pengguna diperlakukan sebagai teks biasa.
export const likeContains = (s) => `%${String(s).replace(/[\\%_]/g, '\\$&')}%`;
