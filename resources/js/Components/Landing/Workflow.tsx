import { useState } from 'react';
import { Check, Award } from 'lucide-react';
import Reveal from './Reveal';

const phases = [
    {
        id: 'plan',
        step: '01',
        title: 'Perencanaan Strategis',
        subtitle: 'Cascading Sasaran Renstra PUPR → Renja Bidang → IKU',
    },
    {
        id: 'measure',
        step: '02',
        title: 'Pengukuran & Realisasi',
        subtitle: 'Input Capaian Fisik & Keuangan + Evidence Sah',
    },
    {
        id: 'evaluate',
        step: '03',
        title: 'Evaluasi AKIP Mandiri',
        subtitle: 'Penilaian Mandiri + Rekomendasi LHE SAKIP',
    },
    {
        id: 'report',
        step: '04',
        title: 'Pelaporan LKjIP & EWS',
        subtitle: 'Deteksi Dini Deviasi + Penyusunan LKjIP Otomatis',
    },
];

export default function Workflow() {
    const [active, setActive] = useState(0);

    return (
        <section
            id="sistem"
            className="relative scroll-mt-14 bg-white dark:bg-[#090d11] py-16 sm:py-24 border-b border-zinc-200 dark:border-zinc-800 overflow-hidden"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Reveal className="mb-14 text-center max-w-2xl mx-auto">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#002B49] border border-amber-400/40 text-[#FFB800] text-xs font-mono font-bold uppercase tracking-wider mb-3 shadow-md">
                        <Award className="w-3.5 h-3.5 text-[#FFB800]" />
                        <span>STANDAR SAKIP PUPR • PERMENPAN-RB NO. 88/2021</span>
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold font-serif text-slate-900 dark:text-white tracking-tight">
                        Empat Siklus Sistem Akuntabilitas Kinerja PUPR Mimika
                    </h2>
                    <p className="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-light">
                        Rangkaian siklus akuntabilitas berkesinambungan - menghubungkan Renstra dinas, verifikasi fisik lapangan, evaluasi AKIP, hingga publikasi LKjIP Kabupaten Mimika.
                    </p>
                </Reveal>

                {/* Four Cycle Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {phases.map((phase, i) => {
                        const isActive = i === active;
                        const isPast = i < active;
                        return (
                            <button
                                key={phase.id}
                                type="button"
                                onClick={() => setActive(i)}
                                className={`text-left p-4 rounded-2xl border transition-all ${
                                    isActive
                                        ? 'bg-gradient-to-br from-[#002B49] to-[#0A2540] text-white border-[#FFB800] shadow-xl scale-[1.02]'
                                        : isPast
                                          ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800 text-slate-800 dark:text-slate-200'
                                          : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                                }`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span
                                        className={`font-mono text-xs font-black px-2 py-0.5 rounded-md ${
                                            isActive
                                                ? 'bg-[#FFB800] text-slate-950'
                                                : isPast
                                                  ? 'bg-[#002B49] text-[#FFB800]'
                                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                        }`}
                                    >
                                        {phase.step}
                                    </span>
                                    {isPast && <Check className="w-4 h-4 text-[#FFB800]" />}
                                </div>
                                <div className="font-serif font-bold text-sm truncate">{phase.title}</div>
                                <div className="text-[10px] opacity-75 truncate mt-0.5">{phase.subtitle}</div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
