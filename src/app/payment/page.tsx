'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { extractApiErrorMessage, isFileWithinSizeLimit } from '@/lib/utils';
import { IconCheck, IconUpload } from '@/components/Icons';

/**
 * เนื้อหาหลักของหน้าชำระเงิน แสดง QR พร้อมเพย์ และฟอร์มอัปโหลดสลิปโอนเงิน
 */
function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const rentalId = searchParams.get('rentalId');
  const amount = searchParams.get('amount');

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ตรวจสอบความครบถ้วนของพารามิเตอร์การชำระเงิน
  useEffect(() => {
    if (!rentalId || !amount) {
      alert('ไม่พบข้อมูลการชำระเงิน กลับสู่หน้าแรก');
      router.push('/');
    }
  }, [rentalId, amount, router]);

  /**
   * ตรวจสอบขนาดไฟล์สลิป (ไม่เกิน 2 MB) และสร้างภาพตัวอย่างก่อนอัปโหลด
   */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!isFileWithinSizeLimit(selectedFile)) {
      alert('ขนาดไฟล์สลิปต้องไม่เกิน 2 MB ครับ กรุณาเลือกรูปใหม่');
      e.target.value = '';
      setFile(null);
      setPreview(null);
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  /**
   * ส่งหลักฐานการโอนเงิน (Multipart FormData) ไปยัง Backend เพื่อรอตรวจสอบ
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !rentalId || !amount) {
      alert('กรุณาแนบรูปสลิปโอนเงินก่อนกดยืนยัน');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('rentalId', rentalId);
      formData.append('amount', Number(amount).toString());
      formData.append('file', file);

      await api.post('/payment/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      alert('แจ้งชำระเงินสำเร็จ! สถานะของคุณคือ "รอตรวจสอบสลิป"');
      router.push('/history');
    } catch (error) {
      alert(extractApiErrorMessage(error, 'เกิดข้อผิดพลาดในการอัปโหลดสลิป'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!rentalId || !amount) return null;

  const qrData = `PromptPay: 0812345678 | Amount: ${amount} THB | RentalID: ${rentalId}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}&margin=10`;

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-lg mx-auto">
        {/* แถบแสดงขั้นตอนการชำระเงิน */}
        <div className="flex items-center justify-center gap-3 mb-8 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-[#1E5B45]">
            <span className="w-5 h-5 rounded-full bg-[#1E5B45] text-white flex items-center justify-center">
              <IconCheck size={12} />
            </span>
            สรุปรายการ
          </span>
          <span className="w-8 h-px bg-[#9F3A1E]" />
          <span className="inline-flex items-center gap-1.5 text-[#9F3A1E] font-semibold">
            <span className="w-5 h-5 rounded-full bg-[#9F3A1E] text-white flex items-center justify-center text-[11px]">
              2
            </span>
            ชำระเงิน
          </span>
          <span className="w-8 h-px bg-[#D6CCC0]" />
          <span className="inline-flex items-center gap-1.5 text-[#78716C]">
            <span className="w-5 h-5 rounded-full bg-[#F2ECE1] text-[#78716C] flex items-center justify-center text-[11px]">
              3
            </span>
            รอตรวจสอบ
          </span>
        </div>

        <div className="bg-white border border-[#E7E0D5] rounded-2xl p-6 sm:p-8">
          <div className="text-center pb-5 mb-6 border-b border-[#E7E0D5]">
            <h1 className="font-serif text-2xl font-semibold text-[#1C1917]">ชำระเงินผ่านพร้อมเพย์</h1>
            <p className="mt-1 text-xs text-[#78716C] font-mono">รหัสรายการ: {rentalId}</p>
          </div>

          <div className="bg-[#FAF7F2] border border-[#E7E0D5] rounded-xl p-6 text-center mb-6">
            <p className="text-xs font-medium text-[#57534E]">ยอดชำระสุทธิ</p>
            <p className="mt-1 text-4xl font-semibold text-[#9F3A1E] tabular-nums">
              {Number(amount).toLocaleString()}
              <span className="text-lg font-normal ml-1">฿</span>
            </p>

            <div className="mt-5 inline-flex flex-col items-center bg-white p-4 rounded-xl border border-[#E7E0D5]">
              <img src={qrUrl} alt="PromptPay QR Code" className="w-44 h-44 object-contain" />
              <p className="mt-3 text-sm font-semibold text-[#1C1917] tabular-nums">
                พร้อมเพย์: 081-234-5678
              </p>
              <p className="text-xs text-[#78716C] mt-0.5">BOOKRENTAL CO., LTD.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-2">
                แนบหลักฐานการโอนเงิน (สลิป)
              </label>
              <label className="border-2 border-dashed border-[#D6CCC0] rounded-xl p-4 cursor-pointer hover:bg-[#FAF7F2] hover:border-[#9F3A1E] transition-colors flex flex-col items-center justify-center min-h-[190px] overflow-hidden">
                {preview ? (
                  <div className="w-full text-center">
                    <img
                      src={preview}
                      alt="Slip Preview"
                      className="max-h-64 mx-auto object-contain rounded-lg"
                    />
                    <p className="mt-2 text-xs text-[#9F3A1E] font-medium">
                      คลิกเพื่อเปลี่ยนรูปสลิป
                    </p>
                  </div>
                ) : (
                  <div className="text-[#78716C] flex flex-col items-center py-6 text-center">
                    <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] text-[#57534E] flex items-center justify-center mb-3">
                      <IconUpload size={18} />
                    </div>
                    <span className="text-sm font-medium text-[#1C1917]">
                      คลิกเพื่อเลือกรูปสลิปโอนเงิน
                    </span>
                    <span className="text-xs text-[#78716C] mt-1">
                      รองรับ JPG, PNG, WEBP ขนาดไม่เกิน 2 MB
                    </span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/jpeg, image/png, image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={!file || isSubmitting}
              className="w-full py-3.5 px-6 bg-[#9F3A1E] text-[#FAF7F2] text-sm font-semibold rounded-xl hover:bg-[#822D15] transition-colors cursor-pointer disabled:bg-[#D6CCC0] disabled:text-[#78716C] disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'กำลังส่งข้อมูล...' : 'แจ้งชำระเงิน'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/**
 * หน้า Payment ห่อหุ้มด้วย Suspense เพื่อรองรับ useSearchParams ของ Next.js
 */
export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex justify-center items-center text-sm text-[#78716C]">
          กำลังเข้าสู่ระบบชำระเงิน...
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
