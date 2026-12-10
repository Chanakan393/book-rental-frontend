'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { BOOK_CATEGORIES, RENTAL_DAYS_OPTIONS } from '@/lib/constants';
import { extractApiErrorMessage, isFileWithinSizeLimit } from '@/lib/utils';
import { IconArrowLeft, IconSearch } from '@/components/Icons';

interface BookFormState {
  title: string;
  author: string;
  description: string;
  coverImage: string;
  category: string[];
  stock: { total: string | number; available: string | number };
  pricing: { day3: string | number; day5: string | number; day7: string | number };
}

/**
 * หน้าเพิ่มหรือแก้ไขข้อมูลหนังสือสำหรับผู้ดูแลระบบ (ใช้พารามิเตอร์ id === 'new' สำหรับสร้างใหม่)
 */
export default function ManageBookPage() {
  const router = useRouter();
  const params = useParams();
  const isEdit = params.id !== 'new';

  const [loading, setLoading] = useState(false);
  const [imageType, setImageType] = useState<'url' | 'file'>('url');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [catFilter, setCatFilter] = useState('');

  const [form, setForm] = useState<BookFormState>({
    title: '',
    author: '',
    description: '',
    coverImage: '',
    category: [],
    stock: { total: '', available: '' },
    pricing: { day3: '', day5: '', day7: '' },
  });

  const isStockInvalid = Number(form.stock.available || 0) > Number(form.stock.total || 0);
  const isCategoryEmpty = form.category.length === 0;

  const visibleCategories = BOOK_CATEGORIES.filter((cat) =>
    cat.toLowerCase().includes(catFilter.toLowerCase())
  );

  // โหลดข้อมูลหนังสือเดิมเมื่ออยู่ในโหมดแก้ไข
  useEffect(() => {
    if (!isEdit) return;

    const fetchBook = async () => {
      try {
        const res = await api.get(`/books/${params.id}`);
        const data = res.data;

        setForm({
          title: data.title || '',
          author: data.author || '',
          description: data.description || '',
          coverImage: data.coverImage || '',
          category: Array.isArray(data.category)
            ? data.category
            : data.category
              ? [data.category]
              : [],
          stock: {
            total: data.stock?.total ?? '',
            available: data.stock?.available ?? '',
          },
          pricing: {
            day3: data.pricing?.day3 ?? '',
            day5: data.pricing?.day5 ?? '',
            day7: data.pricing?.day7 ?? '',
          },
        });

        if (data.coverImage?.startsWith('/uploads') || data.coverImage?.startsWith('http')) {
          setImageType(
            data.coverImage?.startsWith('http') && !data.coverImage?.includes('cloudinary')
              ? 'url'
              : 'file'
          );
        }
      } catch {
        alert('ไม่พบข้อมูลหนังสือ');
        router.push('/');
      }
    };

    fetchBook();
  }, [isEdit, params.id, router]);

  /**
   * ตรวจสอบขนาดไฟล์รูปหน้าปก (ไม่เกิน 2 MB) เมื่อผู้ดูแลเลือกไฟล์
   */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!isFileWithinSizeLimit(file)) {
      alert('ขนาดไฟล์หน้าปกต้องไม่เกิน 2 MB ครับ กรุณาเลือกรูปใหม่');
      e.target.value = '';
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  /**
   * สลับการเลือก/ยกเลิกหมวดหมู่ของหนังสือ
   */
  const handleToggleCategory = (cat: string, checked: boolean) => {
    setForm((prev) => ({
      ...prev,
      category: checked ? [...prev.category, cat] : prev.category.filter((c) => c !== cat),
    }));
  };

  /**
   * ตรวจสอบความถูกต้องของสต็อกและราคา อัปโหลดรูปหน้าปก (ถ้ามี) และบันทึกข้อมูลหนังสือ
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isCategoryEmpty) {
      alert('กรุณาเลือกหมวดหมู่อย่างน้อย 1 หมวดหมู่ครับ!');
      return;
    }

    const total = Number(form.stock.total || 0);
    const available = Number(form.stock.available || 0);
    const day3 = Number(form.pricing.day3 || 0);
    const day5 = Number(form.pricing.day5 || 0);
    const day7 = Number(form.pricing.day7 || 0);

    if (total <= 0) {
      alert('สต็อกทั้งหมดต้องมีอย่างน้อย 1 เล่ม!');
      return;
    }
    if (day3 <= 0 || day5 <= 0 || day7 <= 0) {
      alert('ราคาเช่าต้องมากกว่า 0 บาท!');
      return;
    }
    if (available > total) {
      alert('จำนวนหนังสือพร้อมใช้งาน ห้ามมากกว่าสต็อกทั้งหมด!');
      return;
    }
    if (day3 >= day5 || day5 >= day7) {
      alert('ราคาเช่าไม่ถูกต้อง! ต้องเรียงลำดับ (3 วัน < 5 วัน < 7 วัน)');
      return;
    }

    setLoading(true);
    try {
      let finalCoverImage = form.coverImage;
      if (imageType === 'file' && selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        const uploadRes = await api.post('/books/upload-cover', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        finalCoverImage = uploadRes.data.url;
      }

      const payload = {
        title: form.title,
        author: form.author,
        description: form.description,
        category: form.category,
        coverImage: finalCoverImage,
        stock: { total, available },
        pricing: { day3, day5, day7 },
      };

      if (isEdit) {
        await api.patch(`/books/${params.id}`, payload);
        alert('แก้ไขข้อมูลสำเร็จ!');
      } else {
        await api.post('/books', payload);
        alert('เพิ่มหนังสือเข้าคลังสำเร็จ!');
      }
      router.push('/');
      router.refresh();
    } catch (error) {
      alert('บันทึกไม่สำเร็จ:\n' + extractApiErrorMessage(error, 'เกิดข้อผิดพลาด'));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D6CCC0] rounded-xl text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:border-[#9F3A1E] focus:outline-none transition-colors';
  const labelClass = 'block text-xs font-semibold text-[#1C1917] mb-1.5';

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-8 sm:py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917] mb-5 transition-colors cursor-pointer"
        >
          <IconArrowLeft size={16} />
          ย้อนกลับ
        </button>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E7E0D5] rounded-2xl p-6 sm:p-8 shadow-xs"
        >
          <div className="pb-5 mb-6 border-b border-[#E7E0D5]">
            <h1 className="font-serif text-2xl font-semibold text-[#1C1917]">
              {isEdit ? 'แก้ไขรายละเอียดหนังสือ' : 'เพิ่มหนังสือใหม่เข้าคลัง'}
            </h1>
            <p className="text-xs text-[#78716C] mt-1">
              ระบุข้อมูลหนังสือ หมวดหมู่ จำนวนสต็อก และอัตราค่าเช่าให้ครบถ้วน
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div>
                <label className={labelClass}>ชื่อหนังสือ</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>ผู้แต่ง</label>
                <input
                  type="text"
                  required
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    className={`text-xs font-semibold ${
                      isCategoryEmpty ? 'text-[#B91C1C]' : 'text-[#1C1917]'
                    }`}
                  >
                    หมวดหมู่ ({form.category.length} ที่เลือก)
                    {isCategoryEmpty && ' — กรุณาเลือกอย่างน้อย 1'}
                  </label>
                </div>

                <div className="relative mb-2">
                  <IconSearch
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]"
                  />
                  <input
                    type="text"
                    placeholder="ค้นหาหมวดหมู่..."
                    value={catFilter}
                    onChange={(e) => setCatFilter(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs bg-[#FAF7F2] border border-[#E7E0D5] rounded-lg focus:bg-white focus:border-[#9F3A1E] focus:outline-none"
                  />
                </div>

                <div
                  className={`grid grid-cols-2 gap-2.5 p-3.5 rounded-xl border h-60 overflow-y-auto ${
                    isCategoryEmpty
                      ? 'border-[#FECACA] bg-[#FEF2F2]/40'
                      : 'border-[#E7E0D5] bg-[#FAF7F2]'
                  }`}
                >
                  {visibleCategories.map((cat) => (
                    <label key={cat} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={form.category.includes(cat)}
                        onChange={(e) => handleToggleCategory(cat, e.target.checked)}
                        className="w-4 h-4 rounded accent-[#9F3A1E] cursor-pointer"
                      />
                      <span className="text-xs text-[#57534E] group-hover:text-[#1C1917] select-none">
                        {cat}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="bg-[#FAF7F2] border border-[#E7E0D5] rounded-xl p-5">
                <h2 className="text-xs font-semibold text-[#1C1917] mb-4">สต็อกและอัตราค่าเช่า</h2>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div>
                    <label className="block text-xs text-[#57534E] mb-1">สต็อกทั้งหมด</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={form.stock.total}
                      onChange={(e) =>
                        setForm({ ...form, stock: { ...form.stock, total: e.target.value } })
                      }
                      className="w-full px-3 py-2 bg-white border border-[#D6CCC0] rounded-lg text-sm font-semibold tabular-nums focus:border-[#9F3A1E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      className={`block text-xs mb-1 ${
                        isStockInvalid ? 'text-[#B91C1C] font-semibold' : 'text-[#57534E]'
                      }`}
                    >
                      พร้อมใช้งาน
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={form.stock.available}
                      onChange={(e) =>
                        setForm({ ...form, stock: { ...form.stock, available: e.target.value } })
                      }
                      className={`w-full px-3 py-2 rounded-lg text-sm font-semibold tabular-nums focus:outline-none border ${
                        isStockInvalid
                          ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]'
                          : 'border-[#D6CCC0] bg-white text-[#1C1917] focus:border-[#9F3A1E]'
                      }`}
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-[#E7E0D5]">
                  {RENTAL_DAYS_OPTIONS.map((day) => {
                    const key = `day${day}` as keyof BookFormState['pricing'];
                    return (
                      <div key={day} className="flex justify-between items-center text-sm">
                        <span className="text-[#57534E]">ราคาเช่า {day} วัน</span>
                        <div className="relative">
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            required
                            value={form.pricing[key]}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                pricing: { ...form.pricing, [key]: e.target.value },
                              })
                            }
                            className="w-28 px-3 py-1.5 pr-7 bg-white border border-[#D6CCC0] rounded-lg text-right font-semibold text-[#9F3A1E] tabular-nums focus:border-[#9F3A1E] focus:outline-none"
                            placeholder="0.00"
                          />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#78716C]">
                            ฿
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#FAF7F2] border border-[#E7E0D5] rounded-xl p-5">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-xs font-semibold text-[#1C1917]">รูปหน้าปกหนังสือ</label>
                  <div className="inline-flex bg-white border border-[#E7E0D5] rounded-lg p-0.5">
                    {(['url', 'file'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setImageType(type)}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer uppercase ${
                          imageType === type
                            ? 'bg-[#9F3A1E] text-white'
                            : 'text-[#78716C] hover:text-[#1C1917]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {imageType === 'url' ? (
                  <input
                    type="text"
                    placeholder="https://example.com/cover.jpg"
                    value={form.coverImage}
                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#D6CCC0] rounded-lg text-xs focus:border-[#9F3A1E] focus:outline-none"
                  />
                ) : (
                  <div className="space-y-1.5">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="text-xs text-[#57534E] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-[#9F3A1E] file:text-white hover:file:bg-[#822D15] cursor-pointer"
                    />
                    <p className="text-[11px] text-[#78716C]">รองรับ JPG, PNG ขนาดไม่เกิน 2 MB</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E7E0D5]">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-[#1C1917]">คำอธิบายเรื่องย่อ</label>
              <span
                className={`text-xs tabular-nums ${
                  form.description.length > 2800
                    ? 'text-[#B91C1C] font-semibold'
                    : 'text-[#78716C]'
                }`}
              >
                {form.description.length} / 3000
              </span>
            </div>
            <textarea
              rows={5}
              maxLength={3000}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={`${inputClass} leading-relaxed`}
              placeholder="สรุปเนื้อหาหนังสือโดยสังเขป..."
            />
          </div>

          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 py-3 bg-[#F2ECE1] text-[#1C1917] text-sm font-medium rounded-xl hover:bg-[#EAE2D3] transition-colors cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={loading || isStockInvalid || isCategoryEmpty}
              className="flex-[2] py-3 bg-[#9F3A1E] text-[#FAF7F2] text-sm font-semibold rounded-xl hover:bg-[#822D15] transition-colors cursor-pointer disabled:bg-[#D6CCC0] disabled:text-[#78716C] disabled:cursor-not-allowed"
            >
              {isCategoryEmpty
                ? 'กรุณาเลือกหมวดหมู่'
                : isStockInvalid
                  ? 'จำนวนสต็อกไม่ถูกต้อง'
                  : loading
                    ? 'กำลังบันทึก...'
                    : 'บันทึกข้อมูลหนังสือ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
