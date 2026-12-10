import axios from 'axios';
import type { Book } from './types';

/**
 * Axios instance หลักสำหรับเชื่อมต่อ Backend API
 */
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// แนบ Bearer Token จาก localStorage ในทุกคำขอที่ส่งไปยัง Backend
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// --- Cache & In-flight Deduplication สำหรับ GET /books เพื่อลดการติด 429 Rate Limit ---
const BOOKS_CACHE_TTL_MS = 30_000;
const booksCache = new Map<string, { data: Book[]; expiresAt: number }>();
const inflightRequests = new Map<string, Promise<Book[]>>();

/**
 * ดึงรายการหนังสือพร้อมระบบ Cache (30 วินาที) และรวมคำขอซ้ำที่กำลังทำงานพร้อมกัน
 */
export async function fetchBooksCached(params?: {
  search?: string;
  category?: string;
}): Promise<Book[]> {
  const key = JSON.stringify({
    search: params?.search || '',
    category: params?.category || '',
  });

  const cached = booksCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const inflight = inflightRequests.get(key);
  if (inflight) {
    return inflight;
  }

  const request = api
    .get<Book[]>('/books', {
      params: {
        search: params?.search || undefined,
        category: params?.category || undefined,
      },
    })
    .then((res) => {
      booksCache.set(key, {
        data: res.data,
        expiresAt: Date.now() + BOOKS_CACHE_TTL_MS,
      });
      return res.data;
    })
    .finally(() => {
      inflightRequests.delete(key);
    });

  inflightRequests.set(key, request);
  return request;
}

/**
 * ล้าง Cache รายการหนังสือทั้งหมด (เรียกใช้หลังแอดมินเพิ่ม แก้ไข หรือลบหนังสือ)
 */
export function invalidateBooksCache(): void {
  booksCache.clear();
}
