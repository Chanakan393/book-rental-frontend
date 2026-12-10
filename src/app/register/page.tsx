'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
  extractApiErrorMessage,
  normalizeAndValidatePhone,
  validateUsername,
} from '@/lib/utils';

interface AddressFields {
  details: string;
  houseNo: string;
  moo: string;
  soi: string;
  road: string;
  subDistrict: string;
  district: string;
  province: string;
  zipcode: string;
}

/**
 * ตรวจสอบความถูกต้องของฟิลด์ที่อยู่ย่อยทั้งหมด และคืนค่าข้อความ error หากไม่ผ่าน
 */
function validateAddressFields(addr: AddressFields): string | null {
  if (!/^\d{5}$/.test(addr.zipcode)) {
    return 'รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลักเท่านั้น';
  }
  if (addr.moo && !/^\d+$/.test(addr.moo.trim())) {
    return 'หมู่ที่ต้องเป็นตัวเลขเท่านั้น';
  }

  const textOnlyRegex = /^[a-zA-Zก-๛\s]+$/;
  if (!textOnlyRegex.test(addr.subDistrict.trim())) {
    return 'ตำบล/แขวง ต้องเป็นตัวอักษรเท่านั้น (ห้ามใส่ตัวเลข)';
  }
  if (!textOnlyRegex.test(addr.district.trim())) {
    return 'อำเภอ/เขต ต้องเป็นตัวอักษรเท่านั้น (ห้ามใส่ตัวเลข)';
  }
  if (!textOnlyRegex.test(addr.province.trim())) {
    return 'จังหวัด ต้องเป็นตัวอักษรเท่านั้น (ห้ามใส่ตัวเลข)';
  }

  if (!/^[a-zA-Z0-9ก-๛/]+$/.test(addr.houseNo.trim())) {
    return 'เลขที่บ้าน อนุญาตเฉพาะตัวเลข ตัวอักษร และเครื่องหมาย / เท่านั้น';
  }

  const generalAddressRegex = /^[a-zA-Z0-9ก-๛\s/]*$/;
  if (
    !generalAddressRegex.test(addr.details) ||
    !generalAddressRegex.test(addr.soi) ||
    !generalAddressRegex.test(addr.road)
  ) {
    return 'ข้อมูลที่อยู่ (อาคาร/ซอย/ถนน) ห้ามมีอักษรพิเศษนอกเหนือจาก /';
  }

  return null;
}

/**
 * ประกอบฟิลด์ที่อยู่ย่อยทั้งหมดให้เป็นข้อความที่อยู่ฉบับเต็มสำหรับบันทึกลงฐานข้อมูล
 */
function buildFullAddress(addr: AddressFields): string {
  const parts: string[] = [];
  if (addr.details) parts.push(addr.details);
  if (addr.houseNo) parts.push(`เลขที่ ${addr.houseNo}`);
  if (addr.moo) parts.push(`หมู่ ${addr.moo}`);
  if (addr.soi) parts.push(`ซอย${addr.soi}`);
  if (addr.road) parts.push(`ถนน${addr.road}`);
  if (addr.subDistrict) parts.push(`ตำบล/แขวง ${addr.subDistrict}`);
  if (addr.district) parts.push(`อำเภอ/เขต ${addr.district}`);
  if (addr.province) parts.push(`จังหวัด ${addr.province}`);
  if (addr.zipcode) parts.push(addr.zipcode);
  return parts.join(' ').trim();
}

/**
 * หน้าสมัครสมาชิกใหม่ พร้อมฟอร์มกรอกข้อมูลบัญชีและที่อยู่จัดส่ง
 */
export default function RegisterPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    phoneNumber: '',
  });

  const [addressForm, setAddressForm] = useState<AddressFields>({
    details: '',
    houseNo: '',
    moo: '',
    soi: '',
    road: '',
    subDistrict: '',
    district: '',
    province: '',
    zipcode: '',
  });

  /**
   * อัปเดตค่าฟิลด์ข้อมูลบัญชีผู้ใช้
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  /**
   * อัปเดตค่าฟิลด์ข้อมูลที่อยู่จัดส่ง
   */
  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddressForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  /**
   * ตรวจสอบข้อมูลทั้งหมดและส่งคำขอสมัครสมาชิกไปยัง Backend
   */
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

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

    const addressError = validateAddressFields(addressForm);
    if (addressError) {
      alert(addressError);
      return;
    }

    const fullAddress = buildFullAddress(addressForm);
    if (fullAddress.length < 10) {
      alert('กรุณากรอกข้อมูลที่อยู่ให้ครบถ้วน (อย่างน้อย 10 ตัวอักษร)');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/users/register', {
        ...form,
        username: form.username.trim(),
        phoneNumber: cleanPhone,
        address: fullAddress,
        zipcode: addressForm.zipcode,
      });
      alert('สมัครสมาชิกสำเร็จ!');
      router.push('/login');
    } catch (error) {
      alert(extractApiErrorMessage(error, 'เกิดข้อผิดพลาดในการสมัครสมาชิก'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D6CCC0] rounded-xl text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:border-[#9F3A1E] focus:outline-none transition-colors';
  const labelClass = 'block text-xs font-semibold text-[#1C1917] mb-1.5';

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto bg-white border border-[#E7E0D5] rounded-2xl p-6 sm:p-10 shadow-xs">
        <div className="pb-6 mb-6 border-b border-[#E7E0D5]">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            สมัครสมาชิกใหม่
          </h1>
          <p className="text-xs sm:text-sm text-[#78716C] mt-1">
            กรอกข้อมูลบัญชีและที่อยู่สำหรับจัดส่งหนังสือให้ครบถ้วน
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-[#9F3A1E] pb-2 border-b border-[#F2ECE1]">
              ข้อมูลบัญชีผู้ใช้
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>
                  ชื่อผู้ใช้งาน <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  name="username"
                  required
                  maxLength={20}
                  value={form.username}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  เบอร์โทรศัพท์ <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="tel"
                  name="phoneNumber"
                  required
                  placeholder="081-xxx-xxxx"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  อีเมล <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  รหัสผ่าน (8-20 ตัวอักษร) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  minLength={8}
                  maxLength={20}
                  value={form.password}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-[#9F3A1E] pb-2 border-b border-[#F2ECE1]">
              ที่อยู่สำหรับการจัดส่ง
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>ชื่ออาคาร / คอนโด / หมู่บ้าน / ห้อง</label>
                <input
                  type="text"
                  name="details"
                  value={addressForm.details}
                  onChange={handleAddressChange}
                  placeholder="เช่น คอนโดเอบีซี ชั้น 5 ห้อง 501"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  เลขที่ / บ้านเลขที่ <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  name="houseNo"
                  required
                  value={addressForm.houseNo}
                  onChange={handleAddressChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>หมู่ที่</label>
                <input
                  type="text"
                  name="moo"
                  value={addressForm.moo}
                  onChange={handleAddressChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>ซอย</label>
                <input
                  type="text"
                  name="soi"
                  value={addressForm.soi}
                  onChange={handleAddressChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>ถนน</label>
                <input
                  type="text"
                  name="road"
                  value={addressForm.road}
                  onChange={handleAddressChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  ตำบล / แขวง <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  name="subDistrict"
                  required
                  value={addressForm.subDistrict}
                  onChange={handleAddressChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  อำเภอ / เขต <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  name="district"
                  required
                  value={addressForm.district}
                  onChange={handleAddressChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  จังหวัด <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  name="province"
                  required
                  value={addressForm.province}
                  onChange={handleAddressChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  รหัสไปรษณีย์ <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  name="zipcode"
                  required
                  maxLength={5}
                  value={addressForm.zipcode}
                  onChange={handleAddressChange}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#9F3A1E] text-[#FAF7F2] text-sm font-semibold rounded-xl hover:bg-[#822D15] transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'กำลังลงทะเบียน...' : 'ลงทะเบียนสมัครสมาชิก'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#78716C]">
          มีบัญชีอยู่แล้ว?{' '}
          <Link href="/login" className="font-semibold text-[#9F3A1E] hover:underline">
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </div>
  );
}
