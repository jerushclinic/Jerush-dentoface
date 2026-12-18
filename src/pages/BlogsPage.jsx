import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ArrowRight,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  BookOpen,
  X
} from 'lucide-react';
import { blogService } from '../services/blogService';
import { doctors as mockDoctors } from '../data/doctors';
import { applySeoMetadata } from '../components/common/SeoManager';

const ITEMS_PER_PAGE = 9;
const SMOOTH_EASE = [0.22, 1, 0.36, 1];
const FALLBACK_COVER = '/images/infrastructure/centres-of-excellence.webp';
const FALLBACK_AVATAR = '/images/doctors/binila1.webp';

const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest First' },
  { id: 'oldest', label: 'Oldest First' },
  { id: 'az', label: 'A – Z' }
];

const parseDateMs = (str = '') => {
  const parsed = Date.parse(str);
  return Number.isNaN(parsed) ? 0 : parsed;
};

export default function BlogsPage() {
  const [blogsList, setBlogsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [sortOpen, setSortOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    applySeoMetadata({
      title: 'Medical Insights & Health Articles | Jerush Dentofacial',
      description:
        'Evidence-based articles on Brazilian laser hair reduction, dental implants, Jerushaligne clear aligners, skin resurfacing, and hair restoration by Jerush specialists.',
      canonicalPath: '/blog'
    });

    const fetchBlogs = async () => {
      setLoading(true);
      try {
        const data = await blogService.getBlogs({ status: 'published' });
        const published = (Array.isArray(data) ? data : []).filter(
          (b) => !b.status || b.status === 'published'
        );
        setBlogsList(published);
      } catch (err) {
        console.error('Failed to load blogs:', err);
        setBlogsList([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(blogsList.map((b) => (b.category || '').trim()).filter(Boolean)));
    return ['all', ...unique];
  }, [blogsList]);

  const filteredAndSortedBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = blogsList.filter((blog) => {
      const matchesCat = activeCategory === 'all' || blog.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        (blog.title || '').toLowerCase().includes(q) ||
        (blog.excerpt || '').toLowerCase().includes(q) ||
        (blog.category || '').toLowerCase().includes(q) ||
        (blog.author?.name || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'az') return (a.title || '').localeCompare(b.title || '');
      if (sortBy === 'oldest') return parseDateMs(a.publishedDate) - parseDateMs(b.publishedDate);
      return parseDateMs(b.publishedDate) - parseDateMs(a.publishedDate);
    });
  }, [blogsList, activeCategory, searchQuery, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedBlogs.length / ITEMS_PER_PAGE));
  const paginatedBlogs = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedBlogs.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredAndSortedBlogs, currentPage]);

  const resolveAuthorAvatar = (blog) => {
    if (blog?.author?.image) return blog.author.image;
    const match = mockDoctors.find(
      (d) => d.name.toLowerCase().trim() === (blog?.author?.name || '').toLowerCase().trim()
    );
    return match?.image || FALLBACK_AVATAR;
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
    setSortBy('newest');
  };

  const countText =
    activeCategory === 'all'
      ? `${filteredAndSortedBlogs.length} ${filteredAndSortedBlogs.length === 1 ? 'article' : 'articles'}`
      : `${filteredAndSortedBlogs.length} ${filteredAndSortedBlogs.length === 1 ? 'article' : 'articles'} in "${activeCategory}"`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.jerushdentoface.com/' },
      { '@type': 'ListItem', position: 2, name: 'Medical Insights', item: 'https://www.jerushdentoface.com/blog' }
    ]
  };

  return (
    <main className="w-full bg-[#F8FAFC] font-body text-left min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Signature Jerush Bluish Gradient Hero (Compact Top Spacing Right Below Header) */}
      <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#0B1F44] via-[#1B4A96] to-[#1E97D4] pt-[108px] min-[1281px]:pt-10 pb-10 sm:pb-12 px-4 sm:px-6 text-white shadow-inner">
        <div
          className="absolute -top-24 -right-12 w-[440px] h-[440px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 70%)' }}
        />

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-4">
          <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-2 text-[11px] font-headline font-bold uppercase tracking-wider text-sky-100/80">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span className="text-white/40">/</span>
            <span className="text-white">Medical Insights</span>
          </nav>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-[11px] font-headline font-bold uppercase tracking-[0.12em]">
            <BookOpen className="w-3.5 h-3.5 text-sky-200" />
            <span>Read Doctor-Reviewed Clinical Guides</span>
          </div>

          <h1
            style={{ lineHeight: 1.4 }}
            className="font-headline font-black text-3xl sm:text-5xl lg:text-[3.25rem] text-white leading-[1.4] tracking-tight"
          >
            Expert{' '}
            <span className="bg-gradient-to-r from-brandSky via-sky-200 to-white bg-clip-text text-transparent">
              Clinical Insights
            </span>
          </h1>

          <p className="text-sky-100/90 text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-normal">
            Evidence-based treatment guides on dentistry, clear aligners, diode laser hair reduction, skin aesthetics, and hair restoration across our 4 Regional Centres.
          </p>

          {/* Centered Search Pill */}
          <div className="max-w-lg mx-auto pt-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-5 top-[calc(50%+2px)] -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles, treatments, doctors..."
              aria-label="Search blog articles"
              className="w-full pl-12 pr-11 py-3.5 rounded-full bg-white border border-white/80 text-sm text-slate-800 placeholder-slate-400 shadow-lg focus:outline-none focus:ring-4 focus:ring-sky-300/35 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 absolute right-3 top-[calc(50%+2px)] -translate-y-1/2 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Filter & Sort Toolbar */}
      <section className="bg-white/85 backdrop-blur-md border-b border-slate-200/70 sticky top-0 z-20 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          {/* Category Pill Tabs with Gliding LayoutId */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`relative px-4 py-2 rounded-full text-xs font-headline font-bold whitespace-nowrap transition-colors cursor-pointer select-none ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-600 hover:text-brandBlue bg-slate-100/80 hover:bg-sky-50 border border-slate-200/60'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="blogCategoryPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0F172A] to-brandBlue shadow-sm -z-0"
                    />
                  )}
                  <span className="relative z-10">{cat === 'all' ? 'All Articles' : cat}</span>
                </button>
              );
            })}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0">
            <span className="text-xs font-semibold text-slate-500 lg:hidden">{countText}</span>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen(!sortOpen)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-brandSky text-xs font-headline font-bold text-slate-700 shadow-xs cursor-pointer transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-brandSky" />
                <span>{SORT_OPTIONS.find((o) => o.id === sortBy)?.label}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {sortOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setSortOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-44 bg-white border border-slate-200 rounded-2xl shadow-xl z-40 p-1.5 space-y-0.5"
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSortBy(opt.id);
                            setSortOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            sortBy === opt.id
                              ? 'bg-sky-50 text-brandBlue'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial 3-Column Card Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="hidden lg:flex items-center justify-between mb-6">
          <p className="text-xs font-headline font-bold uppercase tracking-wider text-slate-500">
            {countText}
          </p>
        </div>

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-brandBlue border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 font-headline">
              Loading Clinical Articles...
            </p>
          </div>
        ) : paginatedBlogs.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-3xl p-14 text-center max-w-lg mx-auto space-y-4 shadow-xs my-8">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-brandBlue flex items-center justify-center mx-auto">
              <Search className="w-5 h-5" />
            </div>
            <h2
              style={{ lineHeight: 1.4 }}
              className="font-headline font-extrabold text-xl text-slate-900 leading-[1.4]"
            >
              No matching{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                articles found
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Try selecting another category or clearing your search query.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-5 py-2.5 rounded-full bg-slate-900 hover:bg-brandBlue text-white font-headline font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {paginatedBlogs.map((blog, idx) => (
                <motion.div
                  key={blog.slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.2), ease: SMOOTH_EASE }}
                  className="h-full"
                >
                  <Link
                    to={`/blog/${blog.slug}`}
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="group flex flex-col h-full bg-white rounded-2xl border border-slate-200/90 hover:border-brandSky/60 shadow-[0_4px_20px_rgba(15,23,42,0.05)] hover:shadow-[0_14px_34px_rgba(30,151,212,0.12)] overflow-hidden transition-all duration-300"
                  >
                    {/* Clean Unobstructed Cover Image (Zero Overlay Badges Inside Image) */}
                    <div className="h-[210px] w-full overflow-hidden bg-slate-100 border-b border-slate-100 shrink-0">
                      <img
                        src={blog.featuredImage || FALLBACK_COVER}
                        alt={blog.title}
                        className="w-full h-full object-cover object-center"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_COVER;
                        }}
                      />
                    </div>

                    {/* Clean Card Body */}
                    <div className="p-6 flex flex-col flex-1 gap-3.5">
                      {/* Date & Category Split Row Below Photo */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-500">
                          {blog.publishedDate || 'Clinical Guide'}
                        </span>
                        <span className="text-[11px] font-headline font-bold px-2.5 py-1 rounded-md bg-sky-50 text-brandBlue border border-sky-100">
                          {blog.category || 'Clinical'}
                        </span>
                      </div>

                      <h3 className="font-headline font-bold text-lg text-slate-900 group-hover:text-brandBlue transition-colors leading-[1.4] line-clamp-2 flex-1">
                        {blog.title}
                      </h3>

                      {/* Clinical Reviewer Attribution + Read More Nudge */}
                      <div className="pt-3.5 border-t border-slate-100 flex flex-col gap-3 mt-auto">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={resolveAuthorAvatar(blog)}
                            alt={blog.author?.name || 'Jerush Specialist'}
                            className="w-9 h-9 rounded-full object-cover object-top border border-slate-200 shrink-0"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_AVATAR;
                            }}
                          />
                          <span className="text-xs font-medium text-slate-600 line-clamp-1">
                            Clinically Reviewed By <strong className="text-slate-800">{blog.author?.name || 'Jerush Specialist'}</strong>
                          </span>
                        </div>

                        <div className="inline-flex items-center gap-1.5 group-hover:gap-2.5 text-sm font-headline font-bold text-brandBlue transition-all duration-200">
                          <span>Read more</span>
                          <ArrowRight className="w-4 h-4 text-brandSky" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 px-3.5 h-10 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:border-brandSky disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => {
                      setCurrentPage(pageNum);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-10 h-10 rounded-xl text-xs font-headline font-bold border transition-all cursor-pointer ${
                      currentPage === pageNum
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-brandSky'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 px-3.5 h-10 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:border-brandSky disabled:opacity-40 cursor-pointer"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </>
        )}
      </section>

    </main>
  );
}
