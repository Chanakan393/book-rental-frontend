'use client';

import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { extractApiErrorMessage } from '@/lib/utils';
import { HeroReadingLampArtwork } from '@/components/LampIllustrations';

/**
 * หน้าเข้าสู่ระบบแบบ Editorial Split Layout (Page 10 — Login)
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
    <div className="min-h-[82vh] bg-[#FFFFFF] flex items-center justify-center py-10 px-4 sm:px-6">
      <div className="w-full max-w-4xl border border-[#EAEAEA] rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-2 bg-[#FFFFFF]">
        {/* ฝั่งซ้าย: ภาพโคมไฟและกองหนังสือ */}
        <div className="hidden md:flex flex-col items-center justify-center p-10 bg-[#FAFAFA] border-r border-[#EAEAEA] text-center">
          <HeroReadingLampArtwork className="w-full max-w-[280px] h-auto" />
          <p className="mt-5 font-serif text-lg font-semibold text-[#171717]">
            ยินดีต้อนรับกลับสู่ The Reading Corner
          </p>
          <p className="mt-1 text-xs text-[#777777] max-w-xs">
            เข้าสู่ระบบเพื่อเช่าหนังสือเล่มโปรด ติดตามกำหนดคืน และจัดการรายการโปรดของคุณ
          </p>
        </div>

        {/* ฝั่งขวา: ฟอร์มเข้าสู่ระบบ */}
        <div className="p-7 sm:p-10 flex flex-col justify-center">
          <div className="mb-7">
            <h1 className="font-serif text-2xl font-semibold text-[#171717]">เข้าสู่ระบบ</h1>
            <p className="text-xs text-[#777777] mt-1">
              เข้าสู่บัญชีสมาชิก BookRental ด้วยชื่อผู้ใช้งานหรืออีเมล
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                ชื่อผู้ใช้งาน หรือ อีเมล
              </label>
              <input
                type="text"
                required
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="กรอกชื่อผู้ใช้งานหรืออีเมล"
                className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#EAEAEA] rounded-md text-sm text-[#171717] placeholder:text-[#777777] focus:border-[#171717] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1.5">รหัสผ่าน</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#EAEAEA] rounded-md text-sm text-[#171717] placeholder:text-[#777777] focus:border-[#171717] focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#202020] text-[#FFFFFF] text-sm font-medium rounded-md hover:bg-[#000000] transition-colors cursor-pointer disabled:opacity-60 mt-2"
            >
              {submitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#777777]">
            ยังไม่มีบัญชีสมาชิก?{' '}
            <Link href="/register" className="font-semibold text-[#171717] hover:underline">
              สมัครสมาชิกใหม่
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
