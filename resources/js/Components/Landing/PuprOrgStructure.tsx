import React, { useState } from 'react';
import Reveal from './Reveal';
import { PuprBlueprintGrid, PuprCitySkylinePattern } from './PuprCityPattern';
import { HardHat, Building2, Compass, Activity, Layers, type LucideIcon } from 'lucide-react';

interface BidangData {
    name: string;
    code: string;
    icon: LucideIcon;
    stemSide: 'left' | 'right';
    sections: string[];
}

const SUB_BAGIAN_SEKRETARIAT: string[] = [
    'Sub Bagian Umum dan Kepegawaian',
    'Sub Bagian Keuangan',
    'Sub Bagian Program',
];

const STRUKTUR_BIDANG: BidangData[] = [
    {
        name: 'Bidang Cipta Karya',
        code: 'BIDANG-CK',
        icon: Building2,
        stemSide: 'right',
        sections: [
            'Seksi Bangunan Gedung dan Penataan Lingkungan',
            'Seksi Penyehatan Prasarana Pemukiman',
            'Seksi Air Minum & Sanitasi',
        ],
    },
    {
        name: 'Bidang Bina Marga',
        code: 'BIDANG-BM',
        icon: Compass,
        stemSide: 'left',
        sections: [
            'Seksi Pembangunan dan Peningkatan Jalan dan Jembatan',
            'Seksi Pemeliharaan Jalan dan Jembatan',
            'Seksi Perencanaan & Leger Jalan dan Jembatan',
        ],
    },
    {
        name: 'Bidang Sumber Daya Air',
        code: 'BIDANG-SDA',
        icon: Activity,
        stemSide: 'right',
        sections: [
            'Seksi Pembangunan Sarana & Prasarana SDA',
            'Seksi Operasi & Pemeliharaan SDA',
            'Seksi Bina Manfaat SDA',
        ],
    },
    {
        name: 'Bidang Penataan Ruang',
        code: 'BIDANG-TR',
        icon: Layers,
        stemSide: 'left',
        sections: [
            'Seksi Perencanaan Penataan Ruang',
            'Seksi Pemanfaatan Ruang',
            'Seksi Pengendalian Tata Ruang',
        ],
    },
];

export default function PuprOrgStructure() {
    const [selectedBidang, setSelectedBidang] = useState<string>('BIDANG-BM');

    return (
        <section
            id="struktur-organisasi"
            className="relative bg-gradient-to-b from-[#002B49] via-[#051c2f] to-[#020e17] text-white py-20 sm:py-28 border-b border-amber-500/20 overflow-hidden"
        >
            {/* Blueprint Matrix Grid & City Skyline Pattern */}
            <PuprBlueprintGrid className="opacity-[0.06]" />
            <PuprCitySkylinePattern className="text-[#FFB800] z-0" opacity="0.22" />

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Header Title */}
                <Reveal className="text-center max-w-3xl mx-auto mb-12">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/40 border border-[#FFB800]/40 text-[#FFB800] text-xs font-mono font-bold tracking-wider mb-4 shadow-md">
                        <HardHat className="w-4 h-4" />
                        <span>STRUKTUR RESMI DINAS PUPR KABUPATEN MIMIKA</span>
                    </div>

                    <h2 className="text-3xl sm:text-5xl font-black font-serif text-white tracking-tight leading-tight">
                        Bagan Struktur Organisasi &amp; 4 Bidang Teknis
                    </h2>

                    <p className="mt-3 text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
                        Hierarki kelembagaan pelaksana akuntabilitas kinerja pembangunan infrastruktur di Bumi Amungme &amp; Kamoro.
                    </p>
                </Reveal>

                {/* ══ BAGAN HIERARKI DESKTOP (SESUAI STRUKTUR SOTK RESMI) ══════════════ */}
                <div className="hidden lg:block relative mx-auto max-w-[1180px]">
                    {/* Puncak: Kepala Dinas PUPR Kabupaten Mimika */}
                    <div className="flex justify-center">
                        <div className="relative z-10 w-[340px] xl:w-[375px] rounded-2xl bg-gradient-to-b from-[#072b47] to-[#082238] border-[1.5px] border-[#FFB800] px-7 py-5 text-center shadow-[0_0_28px_rgba(255,184,0,0.14)]">
                            <h3 className="text-lg xl:text-[21px] font-bold font-serif text-white leading-snug">
                                Kepala Dinas PUPR Kabupaten
                                <br />
                                Mimika
                            </h3>
                        </div>
                    </div>

                    {/* Wrapper Garis Tengah Utama (Kepala Dinas -> Bidang -> UPTD) */}
                    <div className="relative">
                        {/* Garis Vertikal Utama Lurus dari Kepala Dinas hingga UPTD */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[1.5px] bg-[#FFB800]/80 z-0"
                        />

                        {/* Baris Menengah: Kelompok Jabatan Fungsional (Kiri) & Sekretaris + 3 Sub Bagian (Kanan) */}
                        <div className="relative grid grid-cols-2 items-start pb-11">
                            {/* Sisi Kiri: Kelompok Jabatan Fungsional */}
                            <div className="relative flex justify-end pr-7 xl:pr-9 pt-11">
                                {/* Garis Solid Siku dari Kepala Dinas ke Kelompok Jabatan Fungsional */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-0 right-[10px] h-[72px] w-[18px] xl:w-[26px] border-r-[1.5px] border-b-[1.5px] border-[#FFB800]/80"
                                />

                                {/* Garis Koordinasi Putus-putus dari Kelompok Jabatan Fungsional ke Garis Koordinasi Tengah */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-[88px] right-[-10px] w-[38px] xl:w-[46px] border-t border-dashed border-[#FFB800]/55"
                                />

                                <div className="relative z-10 w-[235px] xl:w-[255px] rounded-xl bg-[#05111d]/95 border border-amber-400/50 overflow-hidden shadow-lg">
                                    <div className="px-4 py-3.5 text-center border-b border-amber-400/20">
                                        <span className="text-xs font-bold text-white tracking-wide">
                                            Kelompok Jabatan Fungsional
                                        </span>
                                    </div>
                                    {/* Grid kotak fungsional sesuai standar bagan SOTK */}
                                    <div className="grid grid-cols-6 bg-black/35">
                                        {Array.from({ length: 12 }).map((_, cellIdx) => (
                                            <div
                                                key={cellIdx}
                                                className={`h-3.5 border-amber-400/15 ${
                                                    cellIdx % 6 !== 5 ? 'border-r' : ''
                                                } ${cellIdx < 6 ? 'border-b' : ''}`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Sisi Kanan: Sekretaris & 3 Sub Bagian */}
                            <div className="relative pl-8 xl:pl-11 pt-4">
                                {/* Garis Solid Horizontal dari Garis Utama ke Sekretaris */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute left-0 right-1/2 top-[38px] h-[1.5px] bg-[#FFB800]/80"
                                />

                                {/* Garis Koordinasi Putus-putus Horizontal dari bawah Sekretaris */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute left-[10px] right-1/2 top-[48px] border-t border-dashed border-[#FFB800]/60"
                                />

                                {/* Garis Koordinasi Putus-putus Vertikal Turun ke Percabangan Bidang */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute left-[10px] top-[48px] -bottom-[10px] border-l border-dashed border-[#FFB800]/60"
                                />

                                {/* Kotak Sekretaris */}
                                <div className="flex justify-center">
                                    <div className="relative z-10 w-[210px] xl:w-[230px] h-11 rounded-xl bg-gradient-to-b from-[#072b47] to-[#082238] border border-amber-400/60 px-6 flex items-center justify-center text-center shadow-lg">
                                        <span className="text-sm font-bold font-serif text-white">
                                            Sekretaris
                                        </span>
                                    </div>
                                </div>

                                {/* Garis Vertikal Turun dari Sekretaris ke Palang 3 Sub Bagian */}
                                <div className="mx-auto w-[1.5px] h-5 bg-[#FFB800]/80" />

                                {/* 3 Sub Bagian di Bawah Sekretaris */}
                                <div className="relative grid grid-cols-3 gap-x-3">
                                    {SUB_BAGIAN_SEKRETARIAT.map((subBagian, subIdx) => (
                                        <div key={subBagian} className="relative flex flex-col items-center">
                                            {/* Segmen Palang Horizontal 3 Sub Bagian */}
                                            <div
                                                aria-hidden="true"
                                                className={`pointer-events-none absolute top-0 h-[1.5px] bg-[#FFB800]/80 ${
                                                    subIdx === 0
                                                        ? 'left-1/2 -right-1.5'
                                                        : subIdx === 2
                                                          ? '-left-1.5 right-1/2'
                                                          : '-left-1.5 -right-1.5'
                                                }`}
                                            />
                                            <div className="w-[1.5px] h-4 bg-[#FFB800]/80" />
                                            <div className="w-full min-h-[54px] rounded-xl bg-[#05111d]/90 border border-white/15 hover:border-amber-400/45 px-3 py-2.5 flex items-center justify-center text-center text-[11px] font-medium text-slate-100 leading-snug transition-colors shadow-md">
                                                {subBagian}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Baris 4 Bidang Teknis + Garis Komando (Solid) & Koordinasi (Putus-putus) + 12 Seksi */}
                        <div className="grid grid-cols-4 gap-x-5 xl:gap-x-7 pb-10">
                            {STRUKTUR_BIDANG.map((bidang, colIdx) => {
                                const Icon = bidang.icon;
                                const isSelected = selectedBidang === bidang.code;
                                const isRightStem = bidang.stemSide === 'right';
                                const stemColor = isSelected ? 'bg-[#FFB800]/85' : 'bg-[#FFB800]/55';

                                return (
                                    <div key={bidang.code} className="relative flex flex-col">
                                        {/* Area Konektor Atas (Solid Command + Dashed Coordination) */}
                                        <div className="relative h-7 w-full">
                                            {/* Garis Horizontal Solid (Komando) */}
                                            <div
                                                aria-hidden="true"
                                                className={`pointer-events-none absolute top-0 h-[1.5px] bg-[#FFB800]/80 ${
                                                    colIdx === 0
                                                        ? 'left-1/2 -right-2.5 xl:-right-3.5'
                                                        : colIdx === 3
                                                          ? '-left-2.5 xl:-left-3.5 right-1/2'
                                                          : '-left-2.5 xl:-left-3.5 -right-2.5 xl:-right-3.5'
                                                }`}
                                            />
                                            {/* Garis Vertikal Solid Turun ke Bidang */}
                                            <div
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-7 w-[1.5px] bg-[#FFB800]/80"
                                            />

                                            {/* Garis Horizontal Putus-putus (Koordinasi) */}
                                            <div
                                                aria-hidden="true"
                                                className={`pointer-events-none absolute top-[10px] border-t border-dashed border-[#FFB800]/60 ${
                                                    colIdx === 0
                                                        ? 'left-[calc(50%+10px)] -right-2.5 xl:-right-3.5'
                                                        : colIdx === 3
                                                          ? '-left-2.5 xl:-left-3.5 right-[calc(50%-10px)]'
                                                          : '-left-2.5 xl:-left-3.5 -right-2.5 xl:-right-3.5'
                                                }`}
                                            />
                                            {/* Garis Vertikal Putus-putus Turun ke Bidang */}
                                            <div
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-[10px] left-[calc(50%+10px)] h-[18px] border-l border-dashed border-[#FFB800]/60"
                                            />
                                        </div>

                                        {/* Kartu Header Bidang */}
                                        <button
                                            type="button"
                                            onClick={() => setSelectedBidang(bidang.code)}
                                            className={`relative z-10 w-full text-left rounded-xl border px-4 py-4 transition-all duration-300 flex items-center gap-3 ${
                                                isSelected
                                                    ? 'bg-gradient-to-b from-[#093252] to-[#062238] border-[#FFB800] shadow-[0_0_24px_rgba(255,184,0,0.22)]'
                                                    : 'bg-[#05111d]/90 border-white/15 hover:border-amber-400/50 hover:bg-[#07192b]'
                                            }`}
                                        >
                                            <div
                                                className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                                                    isSelected
                                                        ? 'bg-[#FFB800]/20 border-[#FFB800]/50 text-[#FFB800]'
                                                        : 'bg-[#FFB800]/12 border-[#FFB800]/30 text-[#FFB800]'
                                                }`}
                                            >
                                                <Icon className="w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <span className="block text-[9px] font-mono font-bold tracking-wider text-[#FFB800] uppercase">
                                                    {bidang.code}
                                                </span>
                                                <h4 className="text-sm xl:text-[15px] font-bold font-serif text-white leading-snug">
                                                    {bidang.name}
                                                </h4>
                                            </div>
                                        </button>

                                        {/* 3 Kartu Seksi dengan Garis Cabang Vertikal Sisi Kiri / Kanan */}
                                        <div className="relative pt-3.5 space-y-3">
                                            {bidang.sections.map((seksiName, seksiIdx) => {
                                                const isFirst = seksiIdx === 0;
                                                const isLast = seksiIdx === bidang.sections.length - 1;

                                                return (
                                                    <div
                                                        key={seksiName}
                                                        className={`relative flex items-center ${
                                                            isRightStem ? 'pr-4' : 'pl-4'
                                                        }`}
                                                    >
                                                        {/* Segmen Garis Vertikal Cabang Seksi */}
                                                        <div
                                                            aria-hidden="true"
                                                            className={`pointer-events-none absolute w-[1.5px] ${stemColor} ${
                                                                isRightStem ? 'right-1.5' : 'left-1.5'
                                                            } ${isFirst ? '-top-3.5' : 'top-0'} ${
                                                                isLast ? 'bottom-1/2' : '-bottom-3'
                                                            }`}
                                                        />

                                                        {/* Garis Horizontal Pendek ke Kartu Seksi */}
                                                        <div
                                                            aria-hidden="true"
                                                            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 h-[1.5px] w-2.5 ${stemColor} ${
                                                                isRightStem ? 'right-1.5' : 'left-1.5'
                                                            }`}
                                                        />

                                                        <div
                                                            onClick={() => setSelectedBidang(bidang.code)}
                                                            className={`relative z-10 w-full cursor-pointer rounded-xl px-3.5 py-3 text-[11px] xl:text-xs font-medium text-slate-100 leading-snug border transition-colors ${
                                                                isSelected
                                                                    ? 'bg-[#061422]/95 border-amber-400/25 hover:border-amber-400/50'
                                                                    : 'bg-[#05111d]/90 border-white/12 hover:border-amber-400/40'
                                                            }`}
                                                        >
                                                            {seksiName}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Bagian Bawah: Unit Pelaksana Teknis Dinas (UPTD) */}
                    <div className="flex justify-center">
                        <div className="relative z-10 rounded-xl bg-[#05111d]/95 border border-amber-400/60 px-7 py-3.5 text-center shadow-lg">
                            <h4 className="text-xs sm:text-sm font-bold font-serif text-white tracking-wide">
                                Unit Pelaksana Teknis Dinas (UPTD)
                            </h4>
                        </div>
                    </div>
                </div>

                {/* ══ BAGAN HIERARKI MOBILE & TABLET (< lg) ══════════════ */}
                <div className="lg:hidden space-y-6">
                    {/* Kepala Dinas */}
                    <div className="flex flex-col items-center">
                        <div className="w-full max-w-md rounded-2xl bg-gradient-to-b from-[#072b47] to-[#082238] border-[1.5px] border-[#FFB800] px-5 py-4 text-center shadow-xl">
                            <h3 className="text-base sm:text-lg font-bold font-serif text-white leading-snug">
                                Kepala Dinas PUPR Kabupaten Mimika
                            </h3>
                        </div>
                        <div className="w-[1.5px] h-5 bg-[#FFB800]/75" />

                        {/* Kelompok Jabatan Fungsional */}
                        <div className="w-full max-w-sm rounded-xl bg-[#05111d]/95 border border-amber-400/50 overflow-hidden shadow-md">
                            <div className="px-4 py-3 text-center border-b border-amber-400/20">
                                <span className="text-xs font-bold text-white">
                                    Kelompok Jabatan Fungsional
                                </span>
                            </div>
                            <div className="grid grid-cols-6 bg-black/35">
                                {Array.from({ length: 12 }).map((_, cellIdx) => (
                                    <div
                                        key={cellIdx}
                                        className={`h-3 border-amber-400/15 ${
                                            cellIdx % 6 !== 5 ? 'border-r' : ''
                                        } ${cellIdx < 6 ? 'border-b' : ''}`}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="w-[1.5px] h-5 bg-[#FFB800]/75" />

                        {/* Sekretaris + 3 Sub Bagian */}
                        <div className="w-full max-w-md rounded-xl bg-gradient-to-b from-[#072b47] to-[#082238] border border-amber-400/60 px-5 py-3 text-center shadow-md">
                            <span className="text-sm font-bold font-serif text-white">Sekretaris</span>
                        </div>
                        <div className="w-[1.5px] h-4 bg-[#FFB800]/75" />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full max-w-2xl">
                            {SUB_BAGIAN_SEKRETARIAT.map((subBagian) => (
                                <div
                                    key={subBagian}
                                    className="rounded-xl bg-[#05111d]/90 border border-white/15 px-3 py-2.5 text-center text-xs font-medium text-slate-100 flex items-center justify-center"
                                >
                                    {subBagian}
                                </div>
                            ))}
                        </div>
                        <div className="w-[1.5px] h-5 bg-[#FFB800]/75" />
                    </div>

                    {/* 4 Bidang Teknis + 3 Seksi */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {STRUKTUR_BIDANG.map((bidang) => {
                            const Icon = bidang.icon;
                            const isSelected = selectedBidang === bidang.code;
                            const stemColor = isSelected ? 'bg-[#FFB800]/85' : 'bg-[#FFB800]/55';

                            return (
                                <div key={bidang.code} className="flex flex-col">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedBidang(bidang.code)}
                                        className={`w-full text-left rounded-xl border px-4 py-3.5 transition-all flex items-center gap-3 ${
                                            isSelected
                                                ? 'bg-gradient-to-b from-[#093252] to-[#062238] border-[#FFB800] shadow-[0_0_20px_rgba(255,184,0,0.2)]'
                                                : 'bg-[#05111d]/90 border-white/15 hover:border-amber-400/50'
                                        }`}
                                    >
                                        <div className="h-9 w-9 rounded-lg bg-[#FFB800]/15 border border-[#FFB800]/30 flex items-center justify-center text-[#FFB800] shrink-0">
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <span className="block text-[9px] font-mono font-bold tracking-wider text-[#FFB800] uppercase">
                                                {bidang.code}
                                            </span>
                                            <h4 className="text-sm font-bold font-serif text-white leading-snug">
                                                {bidang.name}
                                            </h4>
                                        </div>
                                    </button>

                                    <div className="relative pt-3 space-y-2.5">
                                        {bidang.sections.map((seksiName, seksiIdx) => {
                                            const isFirst = seksiIdx === 0;
                                            const isLast = seksiIdx === bidang.sections.length - 1;

                                            return (
                                                <div key={seksiName} className="relative flex items-center pl-4">
                                                    <div
                                                        aria-hidden="true"
                                                        className={`pointer-events-none absolute left-1.5 w-[1.5px] ${stemColor} ${
                                                            isFirst ? '-top-3' : 'top-0'
                                                        } ${isLast ? 'bottom-1/2' : '-bottom-2.5'}`}
                                                    />
                                                    <div
                                                        aria-hidden="true"
                                                        className={`pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 h-[1.5px] w-2.5 ${stemColor}`}
                                                    />
                                                    <div className="w-full rounded-xl bg-[#05111d]/90 border border-white/12 px-3.5 py-2.5 text-xs font-medium text-slate-100 leading-snug">
                                                        {seksiName}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* UPTD */}
                    <div className="flex flex-col items-center">
                        <div className="w-[1.5px] h-5 bg-[#FFB800]/75" />
                        <div className="w-full max-w-sm rounded-xl bg-[#05111d]/95 border border-amber-400/60 px-6 py-3.5 text-center shadow-lg">
                            <h4 className="text-xs sm:text-sm font-bold font-serif text-white">
                                Unit Pelaksana Teknis Dinas (UPTD)
                            </h4>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
