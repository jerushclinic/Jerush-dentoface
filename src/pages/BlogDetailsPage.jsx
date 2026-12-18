import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, List, ArrowRight, Check, Sparkles } from 'lucide-react';
import { blogService } from '../services/blogService';
import { doctors } from '../data/doctors';
import { sanitizeHtmlDocument } from '../utils/sanitizeHtml';
import { applySeoMetadata } from '../components/common/SeoManager';

const FALLBACK_COVER = '/images/infrastructure/centres-of-excellence.webp';
const FALLBACK_DOCTOR = '/images/doctors/binila1.webp';

export default function BlogDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeId, setActiveId] = useState('');
  const [tocOpen, setTocOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [copySuccess, setCopySuccess] = useState(false);

  const authorDoc = useMemo(() => {
    if (!post?.author?.name) return null;
    const target = post.author.name.toLowerCase().trim();
    return doctors.find((d) => d.name.toLowerCase().trim() === target) || null;
  }, [post]);

  const resolvedAuthorImage = authorDoc?.image || post?.author?.image || FALLBACK_DOCTOR;

  useEffect(() => {
    const fetchPostData = async () => {
      setLoading(true);
      try {
        const targetSlug = slug || 'brazilian-laser-hair-removal-guide-india';
        const fetchedPost = await blogService.getBlogBySlug(targetSlug);
        if (fetchedPost) {
          setPost(fetchedPost);
          const related = await blogService.getRelatedBlogs(
            fetchedPost.slug,
            fetchedPost.category,
            3
          );
          setRelatedPosts(Array.isArray(related) ? related : []);
        } else {
          setPost(null);
        }
      } catch (err) {
        console.error('Failed to load blog article:', err);
        setPost(null);
      } finally {
        setLoading(false);
      }
    };
    fetchPostData();
    setOpenFaqIndex(0);
  }, [slug]);

  // Sync canonical, title, description, OG & keywords dynamically via SeoManager
  useEffect(() => {
    if (!post) return;
    applySeoMetadata({
      title: post.seoTitle || `${post.title} | Jerush Dentofacial`,
      description: post.seoDescription || post.excerpt || '',
      canonicalPath: `/blog/${post.slug}`,
      image: post.featuredImage || FALLBACK_COVER
    });

    const kvs = [post.focusKeywords, post.secondaryKeywords].filter(Boolean).join(', ');
    if (kvs) {
      let metaKeywords = document.querySelector('meta[name="keywords"]');
      if (!metaKeywords) {
        metaKeywords = document.createElement('meta');
        metaKeywords.name = 'keywords';
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.content = kvs;
    }
  }, [post]);

  useEffect(() => {
    let ticking = false;
    let prevProgress = -1;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (totalHeight > 0) {
          const progress = Math.min(100, Math.max(0, Math.round((window.scrollY / totalHeight) * 100)));
          if (progress !== prevProgress) {
            prevProgress = progress;
            setScrollProgress(progress);
          }
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Parse body HTML: extract both flat AND nested FAQ sections cleanly + compile TOC headings
  const parsedContentAndFaqs = useMemo(() => {
    if (!post?.content) return { cleanContent: '', faqs: [], headings: [] };

    const parser = new DOMParser();
    const doc = parser.parseFromString(post.content, 'text/html');
    sanitizeHtmlDocument(doc);

    const faqHeading =
      doc.querySelector('h2#faq, h2#faqs') ||
      Array.from(doc.querySelectorAll('h2')).find((h2) => {
        const txt = (h2.textContent || '').trim().toLowerCase();
        return txt.includes('frequently asked questions') || txt === 'faq' || txt === 'faqs';
      });

    const faqs = [];
    if (faqHeading) {
      const parentFaqWrap =
        faqHeading.parentElement?.getAttribute?.('data-blog-block') === 'faq'
          ? faqHeading.parentElement
          : null;

      if (parentFaqWrap) {
        parentFaqWrap.querySelectorAll('h3').forEach((h3) => {
          const question = h3.innerHTML;
          let answer = '';
          let sib = h3.nextElementSibling;
          while (sib && !['h2', 'h3'].includes(sib.tagName.toLowerCase())) {
            answer += sib.outerHTML;
            sib = sib.nextElementSibling;
          }
          if (question.trim()) faqs.push({ question, answer });
        });
        parentFaqWrap.remove();
      } else {
        const toRemove = [faqHeading];
        let currentEl = faqHeading.nextElementSibling;

        while (currentEl) {
          const tag = currentEl.tagName.toLowerCase();
          if (tag === 'h2') break;
          toRemove.push(currentEl);

          if (tag === 'h3') {
            const question = currentEl.innerHTML;
            let answer = '';
            let nextEl = currentEl.nextElementSibling;
            while (nextEl && !['h2', 'h3'].includes(nextEl.tagName.toLowerCase())) {
              answer += nextEl.outerHTML;
              nextEl = nextEl.nextElementSibling;
            }
            faqs.push({ question, answer });
          } else {
            // Support nested card wrappers created inside Admin Studio
            const nestedH3s = currentEl.querySelectorAll('h3');
            nestedH3s.forEach((h3) => {
              const question = h3.innerHTML;
              let answer = '';
              let sib = h3.nextElementSibling;
              while (sib && !['h2', 'h3'].includes(sib.tagName.toLowerCase())) {
                answer += sib.outerHTML;
                sib = sib.nextElementSibling;
              }
              if (question.trim()) faqs.push({ question, answer });
            });
          }
          currentEl = currentEl.nextElementSibling;
        }

        toRemove.forEach((el) => el.remove());
      }
    }

    const headingElements = Array.from(doc.querySelectorAll('h2, h3'));
    const headings = headingElements.map((el) => {
      const text = (el.textContent || '').trim();
      const id =
        el.id ||
        text
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      el.id = id;
      return { id, text, level: el.tagName.toLowerCase() };
    });

    // Normalize internal & external links cleanly
    doc.querySelectorAll('a').forEach((link) => {
      let href = (link.getAttribute('href') || '').trim();
      if (!href) return;
      if (href.startsWith('www.')) {
        href = `https://${href}`;
        link.setAttribute('href', href);
      }
      if (href.startsWith('http://') || href.startsWith('https://')) {
        try {
          const urlObj = new URL(href, window.location.origin);
          const isInternal =
            urlObj.hostname === window.location.hostname ||
            urlObj.hostname.includes('jerushdentoface.com');
          if (!isInternal) {
            link.setAttribute('target', '_blank');
            link.setAttribute('rel', 'noopener noreferrer');
          }
        } catch {}
      }
    });

    return {
      cleanContent: doc.body.innerHTML,
      faqs,
      headings
    };
  }, [post]);

  const { cleanContent, faqs, headings } = parsedContentAndFaqs;

  const handleContentClick = (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = (link.getAttribute('href') || '').trim();
    if (!href) return;

    if (href.startsWith('#')) {
      e.preventDefault();
      const target = document.getElementById(href.slice(1));
      if (target) {
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - 120,
          behavior: 'smooth'
        });
      }
      return;
    }

    if (href.startsWith('/')) {
      e.preventDefault();
      navigate(href);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      const url = new URL(href, window.location.origin);
      if (
        url.hostname === window.location.hostname ||
        url.hostname.includes('jerushdentoface.com')
      ) {
        e.preventDefault();
        navigate(url.pathname + url.search + url.hash);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch {}
  };

  useEffect(() => {
    if (!post) return;
    const headingElements = document.querySelectorAll('.blog-content-area h2, .blog-content-area h3');
    headingElements.forEach((el) => {
      if (!el.id) {
        el.id = (el.textContent || '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      }
    });

    let lastTrackedId = '';
    let ticking = false;
    const updateActiveHeading = () => {
      const scrollPosition = window.scrollY + 145;
      let currentActiveId = '';
      for (let i = 0; i < headingElements.length; i += 1) {
        const el = headingElements[i];
        if (el.getBoundingClientRect().top + window.scrollY <= scrollPosition) {
          currentActiveId = el.id;
        } else {
          break;
        }
      }
      if (currentActiveId && currentActiveId !== lastTrackedId) {
        lastTrackedId = currentActiveId;
        setActiveId(currentActiveId);
      }
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActiveHeading);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateActiveHeading();
    return () => window.removeEventListener('scroll', onScroll);
  }, [post, cleanContent]);

  const handleTocClick = (id, e) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      window.scrollTo({
        top: element.getBoundingClientRect().top + window.scrollY - 120,
        behavior: 'smooth'
      });
      setActiveId(id);
      setTocOpen(false);
    }
  };

  const handleBookClick = (e) => {
    if (e) e.preventDefault();
    navigate('/contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-[#F8FAFC] flex items-center justify-center pt-[120px] font-body">
        <div className="text-center space-y-4">
          <div className="w-11 h-11 border-4 border-brandBlue border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest font-headline">
            Loading Clinical Guide...
          </p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="w-full min-h-screen bg-[#F8FAFC] flex items-center justify-center pt-[120px] font-body">
        <div className="text-center space-y-5 max-w-md px-6 bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <h1
            style={{ lineHeight: 1.4 }}
            className="font-headline font-black text-2xl sm:text-3xl text-slate-900 leading-[1.4]"
          >
            Article{' '}
            <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
              Not Found
            </span>
          </h1>
          <p className="text-slate-500 text-sm leading-relaxed">
            The clinical guide you requested does not exist or has been relocated. Explore all doctor-reviewed articles instead.
          </p>
          <Link
            to="/blog"
            className="inline-block px-6 py-3 bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider rounded-full shadow-md"
          >
            Browse All Articles
          </Link>
        </div>
      </div>
    );
  }

  const canonicalUrl = `https://www.jerushdentoface.com/blog/${post.slug}`;

  // Split title gracefully for signature two-color headline rule
  const titleWords = (post.title || '').trim().split(/\s+/);
  const splitPoint = Math.max(1, Math.ceil(titleWords.length * 0.58));
  const titleBase = titleWords.slice(0, splitPoint).join(' ');
  const titleAccent = titleWords.slice(splitPoint).join(' ');

  const structuredGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
        headline: post.title,
        description: post.seoDescription || post.excerpt,
        image: post.featuredImage?.startsWith('http')
          ? post.featuredImage
          : `https://www.jerushdentoface.com${post.featuredImage || FALLBACK_COVER}`,
        author: {
          '@type': 'Physician',
          name: post.author?.name || 'Jerush Medical Board',
          jobTitle: post.author?.specialization || 'Specialist Clinician'
        },
        publisher: {
          '@type': 'MedicalOrganization',
          name: 'Jerush Dentofacial & Cosmetic Laser Centre',
          url: 'https://www.jerushdentoface.com/'
        },
        datePublished: post.publishedDate,
        articleSection: post.category
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.jerushdentoface.com/' },
          { '@type': 'ListItem', position: 2, name: 'Medical Insights', item: 'https://www.jerushdentoface.com/blog' },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl }
        ]
      },
      ...(faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.question.replace(/<[^>]+>/g, '').trim(),
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: f.answer.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
                }
              }))
            }
          ]
        : [])
    ]
  };

  return (
    <article className="w-full bg-white font-body text-left relative pt-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredGraph) }}
      />

      {/* Reading Progress Bar */}
      <div
        className="fixed top-0 left-0 h-[4px] bg-gradient-to-r from-brandBlue via-brandSky to-cyan-400 z-[10001] transition-all duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Signature Jerush Bluish Gradient Editorial Split Hero (Compact Top Spacing) */}
      <section className="w-full bg-gradient-to-br from-[#0B1F44] via-[#1B4A96] to-[#1E97D4] pt-[108px] min-[1281px]:pt-10 pb-10 sm:pb-12 px-4 sm:px-6 text-white relative overflow-hidden shadow-inner">
        <div
          className="absolute -top-28 -right-10 w-[460px] h-[460px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 70%)' }}
        />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-12 items-center relative z-10">
          {/* Left Column: Breadcrumb, Two-Color Title & Clinical Author Pill */}
          <div className="space-y-4 text-left">
            <nav aria-label="Breadcrumb" className="text-sky-100/80 text-xs font-headline font-bold uppercase tracking-wider flex flex-wrap items-center gap-2">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <span className="text-white/40 font-normal">/</span>
              <Link to="/blog" className="hover:text-white transition-colors">Blog</Link>
              <span className="text-white/40 font-normal">/</span>
              <span className="text-white">{post.category}</span>
            </nav>

            <div>
              <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md text-white border border-white/25 px-3.5 py-1 rounded-full font-headline font-bold text-[11px] uppercase tracking-wider">
                {post.category}
              </span>
            </div>

            <h1
              style={{ lineHeight: 1.4 }}
              className="font-headline font-black text-2xl sm:text-4xl lg:text-[2.65rem] text-white leading-[1.4] tracking-tight"
            >
              {titleBase}{' '}
              {titleAccent && (
                <span className="bg-gradient-to-r from-brandSky via-sky-200 to-white bg-clip-text text-transparent">
                  {titleAccent}
                </span>
              )}
            </h1>

            {post.excerpt && (
              <p className="text-sm sm:text-base leading-relaxed text-sky-100/90 max-w-2xl">
                {post.excerpt}
              </p>
            )}

            {/* Elevated Clinical Review & Author Card */}
            <div className="inline-flex items-center gap-3.5 bg-white/95 backdrop-blur-md border border-white/80 p-3 pr-5 rounded-2xl shadow-lg">
              <img
                src={resolvedAuthorImage}
                alt={post.author?.name || 'Jerush Specialist'}
                className="w-12 h-12 rounded-full object-cover object-top border border-slate-200 shrink-0"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_DOCTOR;
                }}
              />
              <div className="text-left">
                <span className="text-[10px] font-headline font-extrabold uppercase tracking-wider text-brandBlue block">
                  Clinically Reviewed By {post.reviewedBy || 'Jerush Clinical Board'}
                </span>
                <span className="text-slate-900 text-sm font-headline font-bold block mt-0.5">
                  Written By {post.author?.name || 'Jerush Medical Team'}
                </span>
                <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                  Last Updated {post.publishedDate} &bull; {post.readingTime || '5 min read'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Framed Cover Image (Zero Overlay Badges Inside Photo) */}
          <div className="w-full rounded-3xl bg-white p-2 sm:p-2.5 border border-white/80 shadow-2xl">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100">
              <img
                src={post.featuredImage || FALLBACK_COVER}
                alt={post.title}
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_COVER;
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Sidebar */}
      <section className="w-full px-4 sm:px-6 py-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-10 lg:gap-12">
          {/* Left Sticky Sidebar (Desktop) */}
          <aside className="hidden lg:block space-y-6 self-start sticky top-28">
            {/* Scroll-Spy Table of Contents */}
            {headings.length > 0 && (
              <div className="border border-slate-200/90 bg-white rounded-2xl p-5 shadow-xs">
                <div className="flex items-center gap-2 mb-3.5 font-headline font-extrabold text-sm text-slate-900 pb-3 border-b border-slate-100">
                  <List className="w-4 h-4 text-brandBlue" />
                  Table of Contents
                </div>
                <ul className="space-y-0.5 max-h-[360px] overflow-y-auto">
                  {headings.map((item) => (
                    <li key={item.id} className={item.level === 'h3' ? 'pl-3.5' : ''}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => handleTocClick(item.id, e)}
                        className={`text-[12.5px] leading-snug block font-headline py-2 px-3 border-l-2 transition-all duration-200 ${
                          activeId === item.id
                            ? 'border-brandBlue bg-sky-50/90 text-brandBlue font-bold rounded-r-lg'
                            : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-brandBlue font-medium'
                        }`}
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Clean Meet Our Expert Card (Zero Overlay Sticker Inside Photo) */}
            <div className="border border-slate-200/90 bg-white rounded-2xl overflow-hidden shadow-xs">
              <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-100">
                <img
                  src={resolvedAuthorImage}
                  alt={post.author?.name || 'Specialist Doctor'}
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_DOCTOR;
                  }}
                />
              </div>
              <div className="p-5 text-center space-y-2">
                <span className="text-[10px] font-headline font-extrabold uppercase tracking-widest text-brandSky block">
                  Meet Our Expert
                </span>
                <h3 className="font-headline font-extrabold text-base text-slate-900">
                  {post.author?.name || 'Jerush Medical Board'}
                </h3>
                <p className="text-xs text-slate-500 font-semibold">
                  {authorDoc?.qualification || post.author?.qualification}
                </p>
                <p className="text-[11px] text-slate-500 border-y border-slate-100 py-2">
                  {authorDoc?.role || post.author?.specialization || 'Clinical Specialist'}
                </p>

                {authorDoc?.experience && (
                  <p className="text-xs font-bold text-brandBlue">
                    {authorDoc.experience} Clinical Experience
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleBookClick}
                  className="w-full mt-2 py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider hover:shadow-md transition-all cursor-pointer"
                >
                  Book Consultation &rarr;
                </button>
              </div>
            </div>

            {/* Share Buttons */}
            <div className="border border-slate-200/90 bg-[#F8FAFC] rounded-2xl p-5 space-y-3">
              <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-400 block text-center">
                Share This Article
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    window.open(
                      `https://twitter.com/intent/tweet?url=${encodeURIComponent(canonicalUrl)}&text=${encodeURIComponent(post.title)}`,
                      '_blank'
                    );
                  }}
                  className="px-3 py-2 bg-white hover:border-brandSky border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Share on X
                </button>
                <button
                  type="button"
                  onClick={() => {
                    window.open(
                      `https://api.whatsapp.com/send?text=${encodeURIComponent(`${post.title} ${canonicalUrl}`)}`,
                      '_blank'
                    );
                  }}
                  className="px-3 py-2 bg-white hover:border-brandSky border border-slate-200 rounded-xl text-xs font-bold text-emerald-700 cursor-pointer"
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => {
                    window.open(
                      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonicalUrl)}`,
                      '_blank'
                    );
                  }}
                  className="px-3 py-2 bg-white hover:border-brandSky border border-slate-200 rounded-xl text-xs font-bold text-blue-700 cursor-pointer"
                >
                  Facebook
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(canonicalUrl);
                    setCopySuccess(true);
                    setTimeout(() => setCopySuccess(false), 2000);
                  }}
                  className="px-3 py-2 bg-white hover:border-brandSky border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-1 cursor-pointer"
                >
                  {copySuccess && <Check className="w-3 h-3 text-emerald-600" />}
                  {copySuccess ? 'Copied' : 'Copy Link'}
                </button>
              </div>
            </div>

            {/* Mini Sidebar CTA */}
            <div className="border border-sky-200/80 bg-gradient-to-br from-sky-50 to-white p-5 rounded-2xl space-y-3">
              <div className="flex items-center gap-1.5 text-brandBlue font-headline font-extrabold text-sm">
                <Sparkles className="w-4 h-4 text-brandSky shrink-0" />
                <span>Ready for Personalized Care?</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Visit Thuckalay, Chennai, Trichy, or our UAE Centre for a doctor assessment.
              </p>
              <button
                type="button"
                onClick={handleBookClick}
                className="w-full py-2.5 rounded-full bg-slate-900 hover:bg-brandBlue text-white font-headline font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Schedule Visit
              </button>
            </div>
          </aside>

          {/* Right Main Reading Body */}
          <div className="min-w-0 max-w-[820px]">
            {/* Mobile TOC Accordion */}
            {headings.length > 0 && (
              <div className="lg:hidden border border-slate-200 rounded-2xl bg-white mb-8 shadow-xs overflow-hidden">
                <button
                  type="button"
                  onClick={() => setTocOpen(!tocOpen)}
                  className="flex items-center justify-between w-full p-4 text-left font-headline font-bold text-sm text-slate-900 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <List className="w-4 h-4 text-brandBlue" />
                    Table of Contents
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${tocOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {tocOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden border-t border-slate-100"
                    >
                      <ul className="p-3 space-y-1">
                        {headings.map((item) => (
                          <li key={item.id} className={item.level === 'h3' ? 'pl-4' : ''}>
                            <a
                              href={`#${item.id}`}
                              onClick={(e) => handleTocClick(item.id, e)}
                              className="block py-1.5 px-2.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-sky-50 hover:text-brandBlue"
                            >
                              {item.text}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Editorial Article Body */}
            <div
              className="blog-content-area text-slate-700 text-left"
              dangerouslySetInnerHTML={{ __html: cleanContent }}
              onClick={handleContentClick}
            />

            {/* Structured FAQ Accordion Section */}
            {faqs.length > 0 && (
              <div className="mt-14 pt-10 border-t border-slate-200 space-y-5">
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="font-headline font-black text-2xl sm:text-3xl text-slate-900 leading-[1.4]"
                >
                  Frequently Asked{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Questions
                  </span>
                </h2>
                <div className="space-y-3">
                  {faqs.map((faq, index) => {
                    const isOpen = openFaqIndex === index;
                    return (
                      <div
                        key={index}
                        className={`border rounded-2xl overflow-hidden transition-all ${
                          isOpen
                            ? 'border-brandSky/50 bg-sky-50/40 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-sky-200'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                          className="flex items-center justify-between w-full p-5 text-left font-headline font-bold text-slate-900 cursor-pointer"
                          aria-expanded={isOpen}
                        >
                          <span className="pr-4 text-sm sm:text-[15px]" dangerouslySetInnerHTML={{ __html: faq.question }} />
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                              isOpen ? 'bg-brandBlue text-white rotate-180' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </span>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.22 }}
                              className="overflow-hidden"
                            >
                              <div
                                className="px-5 pb-5 text-slate-600 text-sm leading-relaxed blog-faq-answer"
                                dangerouslySetInnerHTML={{ __html: faq.answer }}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mobile Doctor Author Summary */}
            <div className="lg:hidden mt-10 border border-slate-200 bg-[#F8FAFC] rounded-2xl p-5 flex items-center gap-4">
              <img
                src={resolvedAuthorImage}
                alt={post.author?.name || 'Specialist Doctor'}
                className="w-16 h-16 rounded-full object-cover object-top border border-slate-200 shrink-0"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_DOCTOR;
                }}
              />
              <div className="min-w-0">
                <span className="text-[10px] font-headline font-extrabold uppercase tracking-wider text-brandBlue block">
                  Written By
                </span>
                <p className="font-headline font-bold text-sm text-slate-900 truncate">{post.author?.name}</p>
                <p className="text-xs text-slate-500 truncate">
                  {authorDoc?.qualification || post.author?.qualification}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Articles Grid */}
      {relatedPosts.length > 0 && (
        <section className="w-full bg-[#F8FAFC] py-16 px-4 sm:px-6 border-t border-slate-200/70">
          <div className="max-w-7xl mx-auto space-y-10">
            <h2
              style={{ lineHeight: 1.4 }}
              className="font-headline font-black text-2xl sm:text-3xl text-slate-900 text-center leading-[1.4]"
            >
              Related{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Clinical Articles
              </span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.slug}
                  to={`/blog/${rp.slug}`}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="group bg-white border border-slate-200/90 hover:border-brandSky/60 rounded-2xl overflow-hidden flex flex-col shadow-xs hover:shadow-lg transition-all duration-300"
                >
                  <div className="h-[190px] w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                    <img
                      src={rp.featuredImage || FALLBACK_COVER}
                      alt={rp.title}
                      className="w-full h-full object-cover object-center"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_COVER;
                      }}
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-1 gap-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">{rp.publishedDate}</span>
                      <span className="px-2.5 py-0.5 rounded-md bg-sky-50 text-brandBlue font-headline font-bold text-[10px] uppercase">
                        {rp.category}
                      </span>
                    </div>
                    <h3 className="font-headline font-bold text-base text-slate-900 group-hover:text-brandBlue transition-colors line-clamp-2 leading-[1.4] flex-1">
                      {rp.title}
                    </h3>
                    <div className="inline-flex items-center gap-1.5 group-hover:gap-2.5 text-xs font-headline font-bold text-brandBlue pt-2 border-t border-slate-100 transition-all">
                      <span>Read more</span>
                      <ArrowRight className="w-3.5 h-3.5 text-brandSky" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
