'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';
import {
  extractApiErrorMessage,
  normalizeAndValidatePhone,
  validateUsername,
} from '@/lib/utils';
import AccountSidebar from '@/components/AccountSidebar';

/**
 * หน้าแก้ไขข้อมูลส่วนตัวของสมาชิก (ชื่อผู้ใช้ อีเมล รหัสผ่าน เบอร์โทร และที่อยู่จัดส่ง)
 */
export default function EditProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    phoneNumber: '',
    address: '',
    zipcode: '',
  });

  // โหลดข้อมูลโปรไฟล์ของสมาชิกปัจจุบันจาก Backend
  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await api.get<User>('/users/me');
        setUser(res.data);
        setForm({
          username: res.data.username || '',
          email: res.data.email || '',
          password: '',
          phoneNumber: res.data.phoneNumber || '',
          address: res.data.address || '',
          zipcode: res.data.zipcode || '',
        });
      } catch {
        router.push('/login');
      }
    };
    fetchMe();
  }, [router]);

  /**
   * ตรวจสอบความถูกต้องของข้อมูลโปรไฟล์และส่งคำขออัปเดตไปยัง Backend
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const usernameError = validateUsername(form.username);
    if (usernameError) {
      alert(usernameError);
      return;
    }

    const { cleanPhone, error: phoneError } = normalizeAndValidatePhone(form.phoneNumber);
    if (phoneError) {
      alert(phoneError);
      return;
    }

    const addr = form.address.trim();
    if (addr.length < 10) {
      alert('ที่อยู่ต้องมีความยาวอย่างน้อย 10 ตัวอักษร');
      return;
    }
    if (!/[a-zA-Zก-ฮ]/.test(addr)) {
      alert('ที่อยู่ต้องมีตัวอักษรประกอบด้วย (ห้ามกรอกแค่ตัวเลข)');
      return;
    }
    if (!/^[a-zA-Z0-9ก-ฮะ-์\s./]+$/.test(addr)) {
      alert('ที่อยู่ห้ามมีอักษรพิเศษ (อนุญาตเฉพาะ . และ / เท่านั้น)');
      return;
    }
    if (!/^\d{5}$/.test(form.zipcode)) {
      alert('รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลักเท่านั้น');
      return;
    }

    setLoading(true);
    try {
      const payload: Record<string, string> = {
        ...form,
        username: form.username.trim(),
        phoneNumber: cleanPhone,
      };
      if (!payload.password) delete payload.password;

      const res = await api.patch(`/users/${user._id}`, payload);
      localStorage.setItem('user', JSON.stringify(res.data));
      alert('บันทึกข้อมูลส่วนตัวสำเร็จ!');
      window.location.reload();
    } catch (error) {
      alert(extractApiErrorMessage(error, 'เกิดข้อผิดพลาดในการบันทึกข้อมูล'));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#EAEAEA] rounded-md text-sm text-[#171717] placeholder:text-[#777777] focus:bg-white focus:border-[#202020] focus:outline-none transition-colors';
  const labelClass = 'block text-xs font-semibold text-[#171717] mb-1.5';

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
        <AccountSidebar />

        <main className="flex-1 min-w-0">
          <div className="max-w-xl bg-white border border-[#EAEAEA] rounded-lg p-6 sm:p-9 shadow-xs">
        <div className="pb-5 mb-6 border-b border-[#EAEAEA]">
          <h1 className="font-serif text-2xl font-semibold text-[#171717]">แก้ไขข้อมูลส่วนตัว</h1>
          <p className="text-xs text-[#777777] mt-1">
            อัปเดตข้อมูลติดต่อและที่อยู่สำหรับจัดส่งหนังสือของคุณ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>ชื่อผู้ใช้งาน (Username)</label>
            <input
              type="text"
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>อีเมล (Email)</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              ตั้งรหัสผ่านใหม่{' '}
              <span className="font-normal text-[#777777]">(เว้นว่างไว้หากไม่ต้องการเปลี่ยน)</span>
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className={inputClass}
              placeholder="•••••••• (8-20 ตัวอักษร)"
            />
          </div>

          <div>
            <label className={labelClass}>เบอร์โทรศัพท์ติดต่อ</label>
            <input
              type="tel"
              required
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              className={inputClass}
              placeholder="08X-XXX-XXXX"
            />
          </div>

          <div>
            <label className={labelClass}>ที่อยู่จัดส่ง</label>
            <textarea
              rows={3}
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={`${inputClass} resize-none`}
              placeholder="เลขที่บ้าน, ถนน, ตำบล, อำเภอ..."
            />
          </div>

          <div>
            <label className={labelClass}>รหัสไปรษณีย์</label>
            <input
              type="text"
              required
              maxLength={5}
              value={form.zipcode}
              onChange={(e) => setForm({ ...form, zipcode: e.target.value })}
              className={inputClass}
              placeholder="5XXXX"
            />
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 py-3 bg-[#F5F5F5] text-[#171717] text-sm font-medium rounded-md hover:bg-[#EAEAEA] transition-colors cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-[2] py-3 bg-[#E66C14] text-[#FFFFFF] text-sm font-semibold rounded-md hover:bg-[#D15D0C] transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
            </button>
          </div>
        </form>
          </div>
        </main>
      </div>
    </div>
  );
}
