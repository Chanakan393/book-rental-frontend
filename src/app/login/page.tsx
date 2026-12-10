'use client';

import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { extractApiErrorMessage } from '@/lib/utils';
import { IconBookOpen } from '@/components/Icons';

/**
 * หน้าเข้าสู่ระบบ รองรับการล็อกอินด้วยชื่อผู้ใช้งาน (Username) หรืออีเมล
 */
export default function LoginPage() {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  /**
   * ส่งข้อมูลเข้าสู่ระบบไปยัง Backend และบันทึก Token/User ลง localStorage
   */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', { account, password });

      localStorage.setItem('access_token', res.data.access_token);
      localStorage.setItem('refresh_token', res.data.refresh_token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      alert('เข้าสู่ระบบสำเร็จ!');
      window.location.href = '/';
    } catch (error) {
      alert(extractApiErrorMessage(error, 'ข้อมูลเข้าสู่ระบบไม่ถูกต้อง'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[#FAF7F2] py-12 px-4 sm:px-6">
      <div className="w-full max-w-md bg-white border border-[#E7E0D5] rounded-2xl p-7 sm:p-9 shadow-xs">
        <div className="text-center mb-7">
          <div className="w-11 h-11 rounded-xl bg-[#FDF1EC] text-[#9F3A1E] flex items-center justify-center mx-auto mb-3">
            <IconBookOpen size={20} />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#1C1917]">เข้าสู่ระบบ</h1>
          <p className="text-xs text-[#78716C] mt-1">
            เข้าสู่บัญชีสมาชิก BookRental เพื่อเช่าหนังสือและติดตามรายการ
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              ชื่อผู้ใช้งาน หรือ อีเมล
            </label>
            <input
              type="text"
              required
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder="กรอกชื่อผู้ใช้งานหรืออีเมล"
              className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D6CCC0] rounded-xl text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:border-[#9F3A1E] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">รหัสผ่าน</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D6CCC0] rounded-xl text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:border-[#9F3A1E] focus:outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#9F3A1E] text-[#FAF7F2] text-sm font-semibold rounded-xl hover:bg-[#822D15] transition-colors cursor-pointer disabled:opacity-60 mt-2"
          >
            {submitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#78716C]">
          ยังไม่มีบัญชีสมาชิก?{' '}
          <Link href="/register" className="font-semibold text-[#9F3A1E] hover:underline">
            สมัครสมาชิกใหม่
          </Link>
        </p>
      </div>
    </div>
  );
}
