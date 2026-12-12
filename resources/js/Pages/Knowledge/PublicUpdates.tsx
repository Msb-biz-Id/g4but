import PublicLayout from '@/Layouts/PublicLayout';
import Reveal from '@/Components/Landing/Reveal';
import { PuprBlueprintGrid, PuprCitySkylinePattern } from '@/Components/Landing/PuprCityPattern';
import { formatDate } from '@/lib/utils';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    BookMarked,
    Calendar,
    ChevronDown,
    Download,
    Filter,
    Megaphone,
    MessageSquare,
    Newspaper,
    RotateCcw,
    Search,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import React, { useState } from 'react';

interface UpdateDocument {
    id: number;
    title: string;
    document_type: string;
    category: string | null;
    tags: string | null;
    content: string | null;
    external_url: string | null;
    file_path: string | null;
    cover_image_url: string | null;
    published_at: string | null;
    publisher: { id: number; name: string } | null;
}

interface FacetItem {
    key: string;
    label: string;
    count: number;
}

interface Paginator {
    data: UpdateDocument[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

interface Props {
    documents: Paginator;
    typeFacets: FacetItem[];
    topicFacets: FacetItem[];
    filters: {
        search?: string | null;
        types: string[];
        topics: string[];
        sort: string;
        per_page?: number | string | null;
    };
}

const TYPE_META: Record<
    string,
    {
        label: string;
        pillClass: string;
        thumbBg: string;
        iconColor: string;
        icon: React.ElementType;
    }
> = {
    publication: {
        label: 'Publikasi',
        pillClass: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
        thumbBg: 'bg-gradient-to-br from-rose-50 via-pink-50/70 to-amber-50/60 dark:from-rose-950/40 dark:to-slate-900',
        iconColor: 'text-rose-600 dark:text-rose-400',
        icon: BookMarked,
    },
    news: {
        label: 'Berita Resmi PUPR',
        pillClass: 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60',
        thumbBg: 'bg-gradient-to-br from-sky-50 via-blue-50/70 to-indigo-50/60 dark:from-sky-950/40 dark:to-slate-900',
        iconColor: 'text-[#002B49] dark:text-sky-400',
        icon: Newspaper,
    },
    infographic: {
        label: 'Infografis',
        pillClass: 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
        thumbBg: 'bg-gradient-to-br from-amber-50 via-orange-50/70 to-rose-50/50 dark:from-amber-950/40 dark:to-slate-900',
        iconColor: 'text-amber-600 dark:text-amber-400',
        icon: BarChart3,
    },
    press_release: {
        label: 'Berita dan Siaran Pers',
        pillClass: 'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800/60',
        thumbBg: 'bg-gradient-to-br from-violet-50 via-purple-50/70 to-fuchsia-50/50 dark:from-violet-950/40 dark:to-slate-900',
        iconColor: 'text-violet-600 dark:text-violet-400',
        icon: Megaphone,
    },
};

export default function PublicUpdates({
    documents,
    typeFacets,
    topicFacets,
    filters,
}: Props) {
    const { appConfig } = usePage<any>().props;
    const appName = appConfig?.appName || 'SIPERFORMA PUPR';
    const orgName = appConfig?.organizationName || 'Dinas Pekerjaan Umum dan Penataan Ruang';

    const [searchTerm, setSearchTerm] = useState(filters.search ?? '');
    const [typeSectionOpen, setTypeSectionOpen] = useState(true);
    const [topicSectionOpen, setTopicSectionOpen] = useState(true);
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    const selectedTypes = filters.types ?? [];
    const selectedTopics = filters.topics ?? [];
    const currentSort = filters.sort || 'latest';

    const stripExcerpt = (html: string | null) => {
        if (!html) return '';
        return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
    };

    const navigateWithFilters = (next: {
        search?: string | null;
        types?: string[];
        topics?: string[];
        sort?: string;
    }) => {
        const finalSearch = next.search !== undefined ? next.search : filters.search;
        const finalTypes = next.types !== undefined ? next.types : selectedTypes;
        const finalTopics = next.topics !== undefined ? next.topics : selectedTopics;
        const finalSort = next.sort !== undefined ? next.sort : currentSort;

        const query: Record<string, string> = {};
        if (finalSearch && finalSearch.trim() !== '') query.search = finalSearch.trim();
        if (finalTypes.length > 0) query.types = finalTypes.join(',');
        if (finalTopics.length > 0) query.topics = finalTopics.join(',');
        if (finalSort && finalSort !== 'latest') query.sort = finalSort;

        router.get(route('informasi.update.index'), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const toggleType = (key: string) => {
        const next = selectedTypes.includes(key)
            ? selectedTypes.filter((item) => item !== key)
            : [...selectedTypes, key];
        navigateWithFilters({ types: next });
    };

    const toggleTopic = (key: string) => {
        const next = selectedTopics.includes(key)
            ? selectedTopics.filter((item) => item !== key)
            : [...selectedTopics, key];
        navigateWithFilters({ topics: next });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        navigateWithFilters({ search: searchTerm });
    };

    const resetAllFilters = () => {
        setSearchTerm('');
        navigateWithFilters({ search: null, types: [], topics: [], sort: 'latest' });
    };

    const hasActiveFilter =
        Boolean(filters.search) || selectedTypes.length > 0 || selectedTopics.length > 0;

    const activeSingleTypeLabel =
        selectedTypes.length === 1 ? TYPE_META[selectedTypes[0]]?.label : null;

    const filterSidebarContent = (
        <div className="space-y-4">
            {/* Panel Tipe Konten */}
            <div className="rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0d1724]">
                <button
                    type="button"
                    onClick={() => setTypeSectionOpen((o) => !o)}
                    className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                >
                    <span className="flex items-center gap-2.5 text-sm font-bold text-[#002B49] dark:text-white">
                        <Filter className="h-4 w-4 text-slate-500 dark:text-[#FFB800]" />
                        <span>Tipe Konten</span>
                    </span>
                    <ChevronDown
                        className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                            typeSectionOpen ? 'rotate-180' : ''
                        }`}
                    />
                </button>

                {typeSectionOpen && (
                    <div className="border-t border-slate-100 px-3 py-2.5 space-y-1 dark:border-slate-800/80">
                        {typeFacets.map((facet) => {
                            const checked = selectedTypes.includes(facet.key);
                            return (
                                <label
                                    key={facet.key}
                                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                                        checked
                                            ? 'bg-[#002B49]/5 text-[#002B49] dark:bg-[#FFB800]/10 dark:text-white'
                                            : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <span className="flex items-center gap-2.5 min-w-0">
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleType(facet.key)}
                                            className="h-4 w-4 rounded border-slate-300 text-[#002B49] focus:ring-[#002B49] dark:border-slate-600 dark:bg-slate-900 dark:text-[#FFB800] dark:focus:ring-[#FFB800]"
                                        />
                                        <span className="truncate text-xs sm:text-[13px] font-medium">
                                            {facet.label}
                                        </span>
                                    </span>
                                    <span
                                        className={`inline-flex min-w-[26px] items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                            checked
                                                ? 'bg-[#002B49] text-white dark:bg-[#FFB800] dark:text-slate-950'
                                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                        }`}
                                    >
                                        {facet.count}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Panel Topik */}
            <div className="rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0d1724]">
                <button
                    type="button"
                    onClick={() => setTopicSectionOpen((o) => !o)}
                    className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                >
                    <span className="flex items-center gap-2.5 text-sm font-bold text-[#002B49] dark:text-white">
                        <MessageSquare className="h-4 w-4 text-slate-500 dark:text-[#FFB800]" />
                        <span>Topik</span>
                    </span>
                    <ChevronDown
                        className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                            topicSectionOpen ? 'rotate-180' : ''
                        }`}
                    />
                </button>

                {topicSectionOpen && (
                    <div className="border-t border-slate-100 px-3 py-2.5 space-y-1 dark:border-slate-800/80">
                        {topicFacets.length > 0 ? (
                            topicFacets.map((topic) => {
                                const checked = selectedTopics.includes(topic.key);
                                return (
                                    <label
                                        key={topic.key}
                                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                                            checked
                                                ? 'bg-[#002B49]/5 text-[#002B49] dark:bg-[#FFB800]/10 dark:text-white'
                                                : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        <span className="flex items-center gap-2.5 min-w-0">
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => toggleTopic(topic.key)}
                                                className="h-4 w-4 rounded border-slate-300 text-[#002B49] focus:ring-[#002B49] dark:border-slate-600 dark:bg-slate-900 dark:text-[#FFB800] dark:focus:ring-[#FFB800]"
                                            />
                                            <span className="truncate text-xs sm:text-[13px] font-medium">
                                                {topic.label}
                                            </span>
                                        </span>
                                        <span
                                            className={`inline-flex min-w-[26px] items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                                checked
                                                    ? 'bg-[#002B49] text-white dark:bg-[#FFB800] dark:text-slate-950'
                                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                            }`}
                                        >
                                            {topic.count}
                                        </span>
                                    </label>
                                );
                            })
                        ) : (
                            <p className="px-2.5 py-2 text-xs text-slate-400">
                                Belum ada topik tersedia.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <PublicLayout active="updates">
            <Head>
                <title>
                    {activeSingleTypeLabel
                        ? `${activeSingleTypeLabel} • Informasi Update ${appName}`
                        : `Informasi Update • ${appName}`}
                </title>
                <meta
                    name="description"
                    content={`Portal Informasi Update ${orgName}: Publikasi, Berita Resmi PUPR, Infografis, serta Berita dan Siaran Pers.`}
                />
            </Head>

            {/* ── Compact Official PUPR Hero Banner ───────────────────────────── */}
            <section className="relative overflow-hidden bg-gradient-to-b from-[#002B49] via-[#051c2f] to-[#082238] py-12 sm:py-16 text-white border-b border-amber-500/20">
                <PuprBlueprintGrid className="opacity-[0.06]" />
                <PuprCitySkylinePattern className="text-[#FFB800] z-0" opacity="0.18" />

                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <Reveal>
                        <div className="inline-flex items-center gap-2 rounded-full bg-black/35 border border-[#FFB800]/40 px-3.5 py-1 text-[11px] font-mono font-bold tracking-wider text-[#FFB800] uppercase mb-3">
                            <span>Publikasi • Berita Resmi • Infografis • Siaran Pers</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-serif tracking-tight text-white">
                            Informasi <span className="text-[#FFB800]">Update</span> PUPR Mimika
                        </h1>
                        <p className="mx-auto mt-3 max-w-2xl text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
                            Akses publikasi resmi, berita pembangunan infrastruktur, infografis capaian kinerja, serta siaran pers Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Mimika.
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* ── Main Search, Left Filter & Right Card List (Sesuai Gambar 1) ── */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                {/* Search Bar & Sort Row */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    <form onSubmit={handleSearchSubmit} className="relative flex-1">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Data atau informasi apa yang kamu cari?"
                            className="w-full rounded-full border border-slate-200 bg-white py-3.5 pl-5 pr-12 text-sm text-slate-800 shadow-xs placeholder:text-slate-400 focus:border-[#002B49] focus:outline-none focus:ring-2 focus:ring-[#002B49]/15 dark:border-slate-700 dark:bg-[#0d1724] dark:text-slate-100 dark:focus:border-[#FFB800]"
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchTerm('');
                                    navigateWithFilters({ search: null });
                                }}
                                className="absolute right-11 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                                aria-label="Hapus pencarian"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                        <button
                            type="submit"
                            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-[#002B49] hover:text-white transition-colors dark:text-slate-300 dark:hover:bg-[#FFB800] dark:hover:text-slate-950"
                            aria-label="Cari"
                        >
                            <Search className="h-4 w-4" />
                        </button>
                    </form>

                    <div className="flex items-center gap-2.5">
                        {/* Mobile filter toggle */}
                        <button
                            type="button"
                            onClick={() => setMobileFilterOpen((o) => !o)}
                            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 shadow-xs lg:hidden dark:border-slate-700 dark:bg-[#0d1724] dark:text-slate-200"
                        >
                            <SlidersHorizontal className="h-4 w-4 text-[#002B49] dark:text-[#FFB800]" />
                            <span>Filter</span>
                            {selectedTypes.length + selectedTopics.length > 0 && (
                                <span className="rounded-full bg-[#002B49] px-1.5 py-0.5 text-[10px] text-white dark:bg-[#FFB800] dark:text-slate-950">
                                    {selectedTypes.length + selectedTopics.length}
                                </span>
                            )}
                        </button>

                        {/* Urutkan Berdasarkan */}
                        <div className="relative flex-1 md:flex-none md:w-56">
                            <select
                                value={currentSort}
                                onChange={(e) => navigateWithFilters({ sort: e.target.value })}
                                aria-label="Urutkan Berdasarkan"
                                className="w-full appearance-none rounded-full border border-slate-200 bg-white py-3.5 pl-5 pr-10 text-xs sm:text-sm font-medium text-slate-700 shadow-xs focus:border-[#002B49] focus:outline-none focus:ring-2 focus:ring-[#002B49]/15 dark:border-slate-700 dark:bg-[#0d1724] dark:text-slate-200"
                            >
                                <option value="latest">Urutkan: Terbaru</option>
                                <option value="oldest">Urutkan: Terlama</option>
                                <option value="title_asc">Urutkan: Judul A–Z</option>
                                <option value="title_desc">Urutkan: Judul Z–A</option>
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        </div>
                    </div>
                </div>

                {/* Result Counter + Active Chips */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-bold text-[#002B49] dark:text-white">
                            <span className="h-2 w-2 rounded-full bg-indigo-500 dark:bg-[#FFB800]" />
                            <span>{documents.total} Data Ditemukan</span>
                        </span>

                        {selectedTypes.map((key) => (
                            <button
                                key={`chip-type-${key}`}
                                type="button"
                                onClick={() => toggleType(key)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#002B49]/10 px-2.5 py-1 text-[11px] font-semibold text-[#002B49] hover:bg-[#002B49]/20 dark:bg-[#FFB800]/15 dark:text-[#FFB800]"
                            >
                                <span>{TYPE_META[key]?.label ?? key}</span>
                                <X className="h-3 w-3" />
                            </button>
                        ))}

                        {selectedTopics.map((topic) => (
                            <button
                                key={`chip-topic-${topic}`}
                                type="button"
                                onClick={() => toggleTopic(topic)}
                                className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-[11px] font-semibold text-purple-700 hover:bg-purple-200 dark:bg-purple-950/50 dark:text-purple-300"
                            >
                                <span>{topic}</span>
                                <X className="h-3 w-3" />
                            </button>
                        ))}
                    </div>

                    {hasActiveFilter && (
                        <button
                            type="button"
                            onClick={resetAllFilters}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#002B49] dark:text-slate-400 dark:hover:text-[#FFB800]"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Reset Filter</span>
                        </button>
                    )}
                </div>

                {/* Mobile Filter Drawer */}
                {mobileFilterOpen && <div className="mt-4 lg:hidden">{filterSidebarContent}</div>}

                {/* 2-Column Content Grid */}
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
                    {/* Left Filter Sidebar (Desktop) */}
                    <aside className="hidden lg:block lg:col-span-3 sticky top-24">
                        {filterSidebarContent}
                    </aside>

                    {/* Right Card List */}
                    <div className="lg:col-span-9 space-y-4">
                        {documents.data.length > 0 ? (
                            documents.data.map((doc) => {
                                const meta = TYPE_META[doc.document_type] ?? TYPE_META.news;
                                const PlaceholderIcon = meta.icon;
                                const excerpt = stripExcerpt(doc.content);

                                return (
                                    <article
                                        key={doc.id}
                                        className="group flex flex-col sm:flex-row gap-4 sm:gap-5 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#002B49]/30 hover:shadow-md dark:border-slate-800 dark:bg-[#0d1724] dark:hover:border-[#FFB800]/40"
                                    >
                                        {/* Left Thumbnail */}
                                        <Link
                                            href={route('knowledge.public.show', doc.id)}
                                            className={`relative block h-44 w-full sm:h-36 sm:w-52 shrink-0 overflow-hidden rounded-xl border border-slate-100 dark:border-slate-800 ${
                                                doc.cover_image_url ? 'bg-slate-100 dark:bg-slate-900' : meta.thumbBg
                                            }`}
                                        >
                                            {doc.cover_image_url ? (
                                                <img
                                                    src={doc.cover_image_url}
                                                    alt={doc.title}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4">
                                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 shadow-sm dark:bg-slate-800/80">
                                                        <PlaceholderIcon
                                                            className={`h-6 w-6 ${meta.iconColor}`}
                                                        />
                                                    </div>
                                                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                        {meta.label}
                                                    </span>
                                                </div>
                                            )}
                                        </Link>

                                        {/* Right Content */}
                                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                                            <Link
                                                href={route('knowledge.public.show', doc.id)}
                                                className="block"
                                            >
                                                <h2 className="text-base sm:text-lg font-extrabold text-[#002B49] group-hover:text-blue-700 transition-colors leading-snug line-clamp-2 dark:text-white dark:group-hover:text-[#FFB800]">
                                                    {doc.title}
                                                </h2>
                                                {excerpt && (
                                                    <p className="mt-1.5 text-xs sm:text-[13px] text-slate-500 leading-relaxed line-clamp-2 dark:text-slate-400">
                                                        {excerpt}
                                                    </p>
                                                )}
                                            </Link>

                                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-semibold ${meta.pillClass}`}
                                                    >
                                                        {meta.label}
                                                    </span>
                                                    {doc.category && (
                                                        <span className="inline-flex items-center rounded-full border border-purple-200/80 bg-purple-50 px-3 py-0.5 text-[11px] font-semibold text-purple-700 dark:border-purple-800/60 dark:bg-purple-950/40 dark:text-purple-300">
                                                            {doc.category}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex flex-wrap items-center gap-3">
                                                    <div className="inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-400">
                                                        <Calendar className="h-3.5 w-3.5" />
                                                        <span>
                                                            {doc.published_at
                                                                ? formatDate(doc.published_at)
                                                                : 'Baru dipublikasikan'}
                                                        </span>
                                                    </div>

                                                    {doc.file_path && (
                                                        <a
                                                            href={route('knowledge.public.download', doc.id)}
                                                            className="inline-flex items-center gap-1.5 rounded-full border border-[#002B49]/20 bg-[#002B49]/5 px-3 py-1 text-[11px] font-bold text-[#002B49] hover:bg-[#002B49] hover:text-white transition-colors dark:border-[#FFB800]/40 dark:bg-[#FFB800]/10 dark:text-[#FFB800] dark:hover:bg-[#FFB800] dark:hover:text-slate-950"
                                                        >
                                                            <Download className="h-3.5 w-3.5" />
                                                            <span>Unduh File</span>
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })
                        ) : (
                            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-[#0d1724]">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                                    <Newspaper className="h-7 w-7" />
                                </div>
                                <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-white">
                                    Belum Ada Informasi Update yang Cocok
                                </h3>
                                <p className="mt-1.5 max-w-md text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                                    Coba ubah kata kunci pencarian atau sesuaikan filter Tipe Konten dan Topik di sebelah kiri.
                                </p>
                                {hasActiveFilter && (
                                    <button
                                        type="button"
                                        onClick={resetAllFilters}
                                        className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#002B49] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#08385c] transition-colors dark:bg-[#FFB800] dark:text-slate-950"
                                    >
                                        <RotateCcw className="h-3.5 w-3.5" />
                                        <span>Tampilkan Semua Informasi Update</span>
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Pagination */}
                        {documents.last_page > 1 && (
                            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-4">
                                {documents.links.map((link, idx) => {
                                    const label = link.label
                                        .replace('&laquo;', '«')
                                        .replace('&raquo;', '»');

                                    if (!link.url) {
                                        return (
                                            <span
                                                key={idx}
                                                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-900"
                                            >
                                                {label}
                                            </span>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            preserveScroll
                                            className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                                                link.active
                                                    ? 'border-[#002B49] bg-[#002B49] text-white dark:border-[#FFB800] dark:bg-[#FFB800] dark:text-slate-950'
                                                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#002B49]/40 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0d1724] dark:text-slate-200'
                                            }`}
                                        >
                                            {label}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
