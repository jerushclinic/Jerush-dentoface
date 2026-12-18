import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  Search,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  FileText,
  X,
  RefreshCw,
  Globe
} from 'lucide-react';
import { blogService } from '../../services/blogService';

export default function AdminBlogs() {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'published' | 'draft'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [busySlug, setBusySlug] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => setToast(null), 4000);
  };

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const data = await blogService.getBlogs();
      setBlogs(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      showToast('error', e?.message || 'Failed to load blog articles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const counts = useMemo(() => {
    const published = blogs.filter((b) => b.status === 'published').length;
    const draft = blogs.filter((b) => b.status !== 'published').length;
    return { all: blogs.length, published, draft };
  }, [blogs]);

  const categories = useMemo(() => {
    const set = new Set(blogs.map((b) => (b.category || '').trim()).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return blogs.filter((b) => {
      if (statusFilter === 'published' && b.status !== 'published') return false;
      if (statusFilter === 'draft' && b.status === 'published') return false;
      if (categoryFilter !== 'all' && b.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        (b.title || '').toLowerCase().includes(q) ||
        (b.slug || '').toLowerCase().includes(q) ||
        (b.category || '').toLowerCase().includes(q) ||
        (b.focusKeywords || '').toLowerCase().includes(q) ||
        (b.author?.name || '').toLowerCase().includes(q)
      );
    });
  }, [blogs, statusFilter, categoryFilter, searchQuery]);

  const handleToggleStatus = async (blog) => {
    const updatedStatus = blog.status === 'published' ? 'draft' : 'published';
    setBusySlug(blog.slug);
    try {
      await blogService.updateBlog(blog.slug, { ...blog, status: updatedStatus });
      setBlogs((prev) =>
        prev.map((item) => (item.slug === blog.slug ? { ...item, status: updatedStatus } : item))
      );
      showToast(
        'success',
        `"${blog.title}" moved to ${updatedStatus === 'published' ? 'Published' : 'Draft'}.`
      );
    } catch (err) {
      showToast('error', err?.message || 'Could not update article status.');
    } finally {
      setBusySlug('');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setBusySlug(target.slug);
    try {
      await blogService.deleteBlog(target.slug);
      setBlogs((prev) => prev.filter((item) => item.slug !== target.slug));
      setDeleteTarget(null);
      showToast('success', `Deleted "${target.title}".`);
    } catch (err) {
      showToast('error', err?.message || 'Failed to delete article.');
    } finally {
      setBusySlug('');
    }
  };

  const getSeoStatus = (row) => {
    const hasTitle = Boolean((row.seoTitle || '').trim());
    const hasDesc = Boolean((row.seoDescription || '').trim());
    const hasKw = Boolean((row.focusKeywords || '').trim());
    if (hasTitle && hasDesc && hasKw) return { ok: true, label: 'SEO Ready' };
    if (hasTitle || hasDesc) return { ok: false, label: 'Partial SEO' };
    return { ok: false, label: 'Missing SEO' };
  };

  return (
    <div className="space-y-6 relative z-10 text-left">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-[10px] font-headline font-bold uppercase tracking-widest text-brandBlue dark:text-brandSky mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Sanity-Style Editorial &amp; SEO Desk
          </div>
          <h1 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white">
            Blog &amp; SEO Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
            Create, optimize for Google Search, and publish doctor-reviewed clinical articles
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.open('/blog', '_blank')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-brandSky rounded-xl font-headline font-bold text-xs transition-all shadow-xs cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-brandSky" />
            View Live Blog
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/blog/new')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Article
          </button>
        </div>
      </div>

      {/* Inline Feedback Toast */}
      {toast && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs font-semibold shadow-sm ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="opacity-70 hover:opacity-100 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sanity-Inspired Document Filter Bar */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Status Filter Tabs */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200/70 dark:border-slate-800 self-start">
            {[
              { id: 'all', label: `All (${counts.all})` },
              { id: 'published', label: `Published (${counts.published})` },
              { id: 'draft', label: `Drafts (${counts.draft})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-headline font-bold transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-xl lg:justify-end">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none focus:border-brandSky"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'all' ? 'All Categories' : c}
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, slug, keyword..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 outline-none focus:border-brandSky"
              />
            </div>

            <button
              type="button"
              onClick={fetchBlogs}
              title="Refresh list"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-brandBlue hover:border-brandSky bg-white dark:bg-slate-950 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Document List */}
      {loading ? (
        <div className="flex items-center justify-center h-64 bg-white/60 dark:bg-slate-900/60 rounded-2xl border border-slate-200/70 dark:border-slate-800">
          <div className="w-8 h-8 border-3 border-brandBlue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredBlogs.length === 0 ? (
        <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
          <p className="font-headline font-bold text-sm text-slate-700 dark:text-slate-300">
            No matching articles found
          </p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Create your first SEO-structured clinical guide or clear active search filters.
          </p>
          <div className="pt-2 flex items-center justify-center gap-2">
            {(searchQuery || statusFilter !== 'all' || categoryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setCategoryFilter('all');
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/admin/blog/new')}
              className="px-4 py-2 rounded-xl bg-brandBlue text-white text-xs font-bold cursor-pointer"
            >
              + Create Article
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white/85 dark:bg-slate-900/85 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredBlogs.map((row) => {
              const seoStatus = getSeoStatus(row);
              const isBusy = busySlug === row.slug;
              return (
                <div
                  key={row.slug}
                  className="p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-20 h-14 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0 flex items-center justify-center">
                      {row.featuredImage ? (
                        <img
                          src={row.featuredImage}
                          alt={row.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <FileText className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/blog/new?edit=${encodeURIComponent(row.slug)}`)}
                          className="font-headline font-bold text-sm text-slate-900 dark:text-white hover:text-brandBlue dark:hover:text-brandSky transition-colors text-left line-clamp-1 cursor-pointer"
                        >
                          {row.title}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 truncate max-w-[230px]">
                          /blog/{row.slug}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-brandBlue/8 text-brandBlue dark:bg-brandBlue/20 dark:text-brandSky">
                          {row.category || 'General'}
                        </span>
                        {row.author?.name && <span>• {row.author.name}</span>}
                        {row.publishedDate && <span>• {row.publishedDate}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* SEO Readiness Indicator */}
                    <span
                      title="SEO Title, Description & Focus Keyword status"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                        seoStatus.ok
                          ? 'bg-sky-50 text-brandBlue border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60'
                          : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/50'
                      }`}
                    >
                      <Globe className="w-3 h-3" />
                      {seoStatus.label}
                    </span>

                    {/* Status Toggle */}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleStatus(row)}
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border cursor-pointer transition-all disabled:opacity-50 ${
                        row.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30'
                          : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30'
                      }`}
                    >
                      {isBusy ? 'Updating...' : row.status === 'published' ? 'Published' : 'Draft'}
                    </button>

                    {/* Action Icons */}
                    <div className="flex items-center gap-1 pl-1 border-l border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => window.open(`/blog/${row.slug}`, '_blank')}
                        className="p-2 rounded-lg text-slate-400 hover:text-brandSky hover:bg-brandSky/10 transition-colors cursor-pointer"
                        title="Open Public Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/blog/new?edit=${encodeURIComponent(row.slug)}`)}
                        className="p-2 rounded-lg text-slate-400 hover:text-brandBlue hover:bg-brandBlue/10 transition-colors cursor-pointer"
                        title="Edit in Studio"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setDeleteTarget(row)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer disabled:opacity-50"
                        title="Delete Article"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Clean Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-headline font-extrabold text-base text-slate-900 dark:text-white">
              Delete Blog Article?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This will permanently remove <strong>&ldquo;{deleteTarget.title}&rdquo;</strong> (<span className="font-mono">/blog/{deleteTarget.slug}</span>) from the database.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busySlug === deleteTarget.slug}
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {busySlug === deleteTarget.slug ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
