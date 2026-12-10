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
    <div className="min-h-screen bg-[#FAF7F2] py-8 sm:py-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#E7E0D5]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              จัดการสมาชิก
            </h1>
            <p className="text-sm text-[#57534E] mt-1 tabular-nums">
              สมาชิกทั้งหมด {members.length} บัญชี
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <IconSearch
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C]"
            />
            <input
              type="text"
              placeholder="ค้นหาชื่อผู้ใช้ อีเมล หรือเบอร์โทร..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-[#D6CCC0] rounded-xl text-xs sm:text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#9F3A1E] focus:outline-none"
            />
          </div>
        </div>

        <div className="bg-white border border-[#E7E0D5] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAF7F2] border-b border-[#E7E0D5]">
                <tr>
                  <th className="px-5 py-3.5 text-xs font-semibold text-[#57534E]">ชื่อผู้ใช้งาน</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-[#57534E]">อีเมล</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-[#57534E]">เบอร์โทรศัพท์</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-[#57534E] text-right">
                    การจัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE1]">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-sm text-[#78716C]">
                      กำลังโหลดรายชื่อสมาชิก...
                    </td>
                  </tr>
                ) : filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-sm text-[#78716C]">
                      ไม่พบสมาชิกที่ค้นหา
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((m) => (
                    <tr key={m._id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-[#F2ECE1] text-[#1C1917] flex items-center justify-center text-xs font-semibold shrink-0">
                            {m.username?.[0]?.toUpperCase() || 'U'}
                          </span>
                          <span className="text-sm font-semibold text-[#1C1917]">{m.username}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-[#57534E]">{m.email}</td>
                      <td className="px-5 py-4 text-sm text-[#57534E] tabular-nums">
                        {m.phoneNumber || '-'}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/members/${m._id}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF7F2] text-[#1C1917] border border-[#D6CCC0] rounded-lg text-xs font-medium hover:bg-[#9F3A1E] hover:text-white hover:border-[#9F3A1E] transition-colors"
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
