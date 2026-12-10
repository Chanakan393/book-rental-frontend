'use client';

import React, { useState } from 'react';

interface HeroBannerProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

/**
 * Hero Banner หลักของหน้าแรก พร้อมโคมไฟตั้งโต๊ะที่คลิกเปิด-ปิดไฟได้จริง
 * สลับบรรยากาศระหว่างโหมดเปิดไฟอบอุ่นและโหมดปิดไฟกลางคืนพร้อมแอนิเมชันลื่นไหล
 */
export default function HeroBanner({
  searchTerm,
  onSearchTermChange,
  onSubmit,
}: HeroBannerProps) {
  const [lampOn, setLampOn] = useState(true);
  const [pulling, setPulling] = useState(false);

  /**
   * สลับสถานะเปิด-ปิดโคมไฟ พร้อมแอนิเมชันดึงสวิตช์
   */
  const handleToggleLamp = () => {
    setPulling(true);
    setLampOn((prev) => !prev);
    setTimeout(() => setPulling(false), 240);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 animate-fade-up">
      <div
        className={`relative w-full rounded-xl shadow-sm border overflow-hidden select-none transition-colors duration-500 ${
          lampOn
            ? 'bg-[#FFF4E8] border-[#F3E6D8]'
            : 'bg-[#1F1C1A] border-[#332E2B]'
        }`}
      >
        {/* ปุ่มสถานะโคมไฟมุมขวาบน */}
        <button
          type="button"
          onClick={handleToggleLamp}
          aria-pressed={lampOn}
          className={`absolute top-3 right-3 sm:top-4 sm:right-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all cursor-pointer shadow-xs ${
            lampOn
              ? 'bg-white/90 text-[#292524] hover:bg-white border border-[#EAE2D3]'
              : 'bg-[#2E2A27]/90 text-[#FDE68A] hover:bg-[#3A3531] border border-[#4A443F]'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full transition-colors ${
              lampOn ? 'bg-[#E66C14]' : 'bg-[#6B7280]'
            }`}
          />
          <span>{lampOn ? 'ปิดไฟโคมไฟ' : 'เปิดไฟโคมไฟ'}</span>
        </button>

        {/* Full-Bleed Background & Interactive Illustration SVG Layer */}
        <svg
          viewBox="0 0 960 400"
          className="w-full h-auto block"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="lightConeGrad"
              x1="740"
              y1="88"
              x2="540"
              y2="390"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFF5C8" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#FFEBA8" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#FFE79C" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient
              id="lampShadeGrad"
              x1="735"
              y1="22"
              x2="825"
              y2="95"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#45413E" />
              <stop offset="50%" stopColor="#2E2B29" />
              <stop offset="100%" stopColor="#23201E" />
            </linearGradient>
            <linearGradient
              id="deskTopGrad"
              x1="505"
              y1="376"
              x2="960"
              y2="376"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={lampOn ? '#DF8A4B' : '#7C4826'} />
              <stop offset="100%" stopColor={lampOn ? '#D2783B' : '#63381C'} />
            </linearGradient>
          </defs>

          {/* 1. Base Background (Left) */}
          <rect
            x="0"
            y="0"
            width="960"
            height="400"
            fill={lampOn ? '#FFF4E8' : '#1F1C1A'}
            className="transition-colors duration-500"
          />

          {/* 2. Diagonal Split Background (Right) */}
          <polygon
            points="622,0 960,0 960,400 442,400"
            fill={lampOn ? '#F6B05A' : '#2C2623'}
            className="transition-colors duration-500"
          />

          {/* 3. Lamp Light Cone (Fades smoothly when lamp is toggled) */}
          <polygon
            points="712,72 802,108 665,400 398,400"
            fill="url(#lightConeGrad)"
            className={`transition-opacity duration-500 ${
              lampOn ? 'opacity-100 animate-lamp-pulse' : 'opacity-0'
            }`}
          />

          {/* 4. Interactive Desk Lamp (Click to toggle ON/OFF) */}
          <g
            id="desk-lamp"
            onClick={handleToggleLamp}
            role="button"
            tabIndex={0}
            aria-label={lampOn ? 'ปิดโคมไฟ' : 'เปิดโคมไฟ'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleToggleLamp();
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            {/* Invisible larger hit area for easy clicking */}
            <rect x="700" y="20" width="245" height="360" fill="transparent" />

            <path d="M882 356 L918 148" stroke="#2D2A28" strokeWidth="14" strokeLinecap="round" />
            <path d="M918 148 L802 62" stroke="#2D2A28" strokeWidth="14" strokeLinecap="round" />
            <circle cx="918" cy="148" r="14" fill="#23201E" />
            <circle cx="918" cy="148" r="5" fill="#4C4845" />

            <g transform="translate(806, 62) rotate(22)">
              <rect x="-14" y="-12" width="24" height="20" rx="5" fill="#23201E" />
            </g>

            {/* Pull chain switch */}
            <g
              className="transition-transform duration-200"
              style={{ transform: pulling ? 'translateY(8px)' : 'translateY(0px)' }}
            >
              <line x1="788" y1="98" x2="788" y2="140" stroke="#78716C" strokeWidth="2" />
              <circle cx="788" cy="144" r="5" fill={lampOn ? '#E66C14' : '#A8A29E'} />
            </g>

            {/* Lamp Shade Bell/Cone */}
            <g transform="translate(766, 65) rotate(21)">
              <path
                d="M-38,-22 C-34,-44 26,-44 34,-22 L52,26 C54,32 -54,32 -52,26 Z"
                fill="url(#lampShadeGrad)"
              />
              <path
                d="M-30,-16 C-26,-32 16,-32 24,-16"
                stroke="#595450"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
                opacity="0.5"
              />
              {/* Bright Glowing Inner Opening vs Dimmed Bulb */}
              <ellipse
                cx="0"
                cy="27"
                rx="51"
                ry="13"
                fill={lampOn ? '#FFFDF2' : '#3E3A37'}
                className="transition-colors duration-300"
              />
              <ellipse
                cx="0"
                cy="24"
                rx="22"
                ry="7"
                fill={lampOn ? '#FFFFFF' : '#57534E'}
                className="transition-colors duration-300"
              />
            </g>

            <path d="M862 354 L894 354 L902 364 L854 364 Z" fill="#23201E" />
            <path
              d="M830 376 C830 361 844 358 878 358 C912 358 926 361 926 376 Z"
              fill="#2E2B29"
            />
            <path
              d="M844 364 C858 361 898 361 912 364"
              stroke="#4D4946"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </g>

          {/* 5. Books Stack & Standing Books (Dims subtly when lamp is off) */}
          <g
            id="books-group"
            className="transition-opacity duration-500"
            opacity={lampOn ? 1 : 0.72}
          >
            <rect x="556" y="373" width="280" height="5" rx="2.5" fill="#B5652E" opacity="0.35" />

            <g id="book-red">
              <rect x="772" y="206" width="60" height="170" rx="3" fill="#CA5542" />
              <rect x="814" y="206" width="18" height="170" rx="2" fill="#DC6C57" />
              <line x1="814" y1="206" x2="814" y2="376" stroke="#B34433" strokeWidth="1.5" />
              <rect x="772" y="206" width="9" height="170" fill="#A33E2E" opacity="0.55" />
            </g>

            <g id="book-teal">
              <rect x="684" y="192" width="62" height="184" rx="3" fill="#276363" />
              <rect x="746" y="192" width="28" height="184" rx="2" fill="#6D97B4" />
              <line x1="752" y1="192" x2="752" y2="376" stroke="#537B96" strokeWidth="1.5" />
              <line
                x1="769"
                y1="192"
                x2="769"
                y2="376"
                stroke="#85AEC9"
                strokeWidth="1.5"
                opacity="0.6"
              />
              <polygon points="684,225 734,225 718,376 684,376" fill="#1C4B4B" opacity="0.55" />
            </g>

            <g id="book-green" transform="translate(658, 286) rotate(8.5)">
              <rect x="-46" y="-65" width="94" height="122" rx="3" fill="#2A5F33" />
              <rect x="34" y="-62" width="16" height="116" rx="1" fill="#F3EBD8" />
              <line x1="39" y1="-60" x2="39" y2="52" stroke="#DDD2BA" strokeWidth="1" />
              <line x1="44" y1="-60" x2="44" y2="52" stroke="#DDD2BA" strokeWidth="1" />
              <rect x="-52" y="-65" width="90" height="122" rx="3" fill="#3D7F46" />
              <rect x="-52" y="-65" width="10" height="122" rx="2" fill="#326C3A" />
              <polygon points="-42,-65 18,-65 -14,57 -42,57" fill="#529A5C" opacity="0.22" />
            </g>

            <g id="book-horizontal">
              <rect x="560" y="370" width="174" height="6" rx="2" fill="#E17239" />
              <rect x="564" y="348" width="164" height="22" fill="#FAF5EC" />
              <line x1="565" y1="354" x2="726" y2="354" stroke="#E7DFD1" strokeWidth="1" />
              <line x1="565" y1="360" x2="726" y2="360" stroke="#E7DFD1" strokeWidth="1" />
              <line x1="565" y1="365" x2="726" y2="365" stroke="#E7DFD1" strokeWidth="1" />
              <rect x="560" y="342" width="174" height="7" rx="2" fill="#EB7E44" />
              <rect x="722" y="342" width="16" height="34" rx="3" fill="#EE834A" />
              <line x1="726" y1="343" x2="726" y2="375" stroke="#CF6630" strokeWidth="1.5" />
            </g>
          </g>

          {/* 6. Wooden Desk Surface */}
          <g id="wooden-desk">
            <path
              d="M510 376 L960 376 L960 400 L504 400 L504 382 C504 378.5 506.5 376 510 376 Z"
              fill="url(#deskTopGrad)"
            />
            <line
              x1="508"
              y1="377"
              x2="960"
              y2="377"
              stroke="#EAA068"
              strokeWidth="1.5"
              opacity={lampOn ? 0.7 : 0.25}
            />
            <rect x="504" y="395" width="456" height="5" fill="#B9652D" opacity="0.45" />
          </g>
        </svg>

        {/* Left Text & Search Overlay */}
        <div className="absolute inset-0 flex items-center pointer-events-none">
          <div className="w-full px-6 sm:px-12 md:px-14">
            <div className="max-w-[58%] sm:max-w-[50%] pointer-events-auto">
              <h1
                className={`font-bold tracking-tight leading-[1.18] text-[20px] sm:text-[36px] md:text-[44px] transition-colors duration-500 ${
                  lampOn ? 'text-[#1F1C1A]' : 'text-[#FFF4E8]'
                }`}
              >
                เช่าหนังสือดี ๆ
                <br />
                อ่านได้ไม่มีจำกัด
              </h1>

              <p
                className={`font-normal leading-[1.45] mt-2 sm:mt-3.5 text-[11px] sm:text-[15px] md:text-[16px] transition-colors duration-500 ${
                  lampOn ? 'text-[#59524C]' : 'text-[#D6D3D1]'
                }`}
              >
                พบหนังสือหลากหลายหมวดหมู่
                <br />
                เช่าง่าย ส่งคืนสะดวก
              </p>

              <form
                onSubmit={onSubmit}
                className="mt-4 sm:mt-6 flex items-stretch w-full max-w-[420px] bg-white rounded-[8px] border border-[#E6DED5] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden focus-within:border-[#E66C14] transition"
              >
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => onSearchTermChange(e.target.value)}
                  placeholder="ค้นหาหนังสือ ชื่อผู้แต่ง หรือหมวดหมู่"
                  className="flex-1 min-w-0 px-3 sm:px-4 py-2 sm:py-3 text-[11px] sm:text-[14px] text-[#262320] placeholder:text-[#8E867E] bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="ค้นหาหนังสือ"
                  className="w-10 sm:w-12 shrink-0 bg-[#322F2D] hover:bg-[#1F1D1B] active:bg-[#E66C14] text-white flex items-center justify-center transition cursor-pointer"
                >
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <line x1="20" y1="20" x2="16.65" y2="16.65" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
