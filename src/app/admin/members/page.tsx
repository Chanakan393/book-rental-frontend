'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';
import { IconArrowRight, IconSearch } from '@/components/Icons';

/**
 * หน้าจัดการรายชื่อสมาชิกทั้งหมดสำหรับผู้ดูแลระบบ พร้อมช่องค้นหาแบบเรียลไทม์
 */
export default function MemberManagementPage() {
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  // ดึงรายชื่อสมาชิกทั้งหมดจาก Backend
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await api.get<User[]>('/users');
        setMembers(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, []);

  // กรองรายชื่อสมาชิกตามชื่อผู้ใช้ อีเมล หรือเบอร์โทรศัพท์
  const filteredMembers = members.filter((m) => {
    const q = query.toLowerCase();
    return (
      m.username?.toLowerCase().includes(q) ||
      m.email?.toLowerCase().includes(q) ||
      m.phoneNumber?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#EAEAEA]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171717]">
              จัดการสมาชิก
            </h1>
            <p className="text-sm text-[#777777] mt-1 tabular-nums">
              สมาชิกทั้งหมด {members.length} บัญชี
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <IconSearch
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777777]"
            />
            <input
              type="text"
              placeholder="ค้นหาชื่อผู้ใช้ อีเมล หรือเบอร์โทร..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-[#EAEAEA] rounded-md text-xs sm:text-sm text-[#171717] placeholder:text-[#777777] focus:border-[#202020] focus:outline-none"
            />
          </div>
        </div>

        <div className="bg-white border border-[#EAEAEA] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FFFFFF] border-b border-[#EAEAEA]">
                <tr>
                  <th className="px-5 py-3.5 text-xs font-semibold text-[#777777]">ชื่อผู้ใช้งาน</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-[#777777]">อีเมล</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-[#777777]">เบอร์โทรศัพท์</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-[#777777] text-right">
                    การจัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F5F5]">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-sm text-[#777777]">
                      กำลังโหลดรายชื่อสมาชิก...
                    </td>
                  </tr>
                ) : filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-sm text-[#777777]">
                      ไม่พบสมาชิกที่ค้นหา
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((m) => (
                    <tr key={m._id} className="hover:bg-[#FFFFFF]/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-[#F5F5F5] text-[#171717] flex items-center justify-center text-xs font-semibold shrink-0">
                            {m.username?.[0]?.toUpperCase() || 'U'}
                          </span>
                          <span className="text-sm font-semibold text-[#171717]">{m.username}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-[#777777]">{m.email}</td>
                      <td className="px-5 py-4 text-sm text-[#777777] tabular-nums">
                        {m.phoneNumber || '-'}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/members/${m._id}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFFFFF] text-[#171717] border border-[#EAEAEA] rounded-lg text-xs font-medium hover:bg-[#E66C14] hover:text-white hover:border-[#202020] transition-colors"
                        >
                          ดูประวัติการเช่า
                          <IconArrowRight size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
