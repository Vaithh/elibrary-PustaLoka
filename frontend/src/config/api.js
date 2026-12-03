const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost/elibrary'
export const API_BASE_URL = rawUrl.replace(/\/$/, '')