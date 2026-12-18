import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Eye,
  ChevronDown,
  Plus,
  Undo,
  Redo,
  ExternalLink,
  Link as LinkIcon,
  Unlink,
  X,
  Check,
  Upload,
  Lock,
  Unlock,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Globe,
  FileText,
  Sparkles,
  Monitor,
  Smartphone,
  ListOrdered,
  Underline,
  RemoveFormatting,
  Send,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  Image as ImageIcon
} from 'lucide-react';
import { blogService } from '../../services/blogService';
import { doctorService } from '../../services/doctorService';
import { compressImageFile, isSupportedImageFile } from '../components/EventFormModal';
import useUndoRedo from '../hooks/useUndoRedo';

const EMPTY_BLOG = {
  title: '',
  slug: '',
  excerpt: '',
  featuredImage: '',
  content: '',
  category: 'Dermatology',
  publishedDate: '',
  readingTime: '5 min read',
  seoTitle: '',
  seoDescription: '',
  canonicalUrl: '',
  focusKeywords: '',
  secondaryKeywords: '',
  reviewedBy: 'Jerush Clinical Board',
  status: 'draft',
  author: { name: '', qualification: '', specialization: '', bio: '', image: '' }
};

const DEFAULT_CATEGORIES = [
  'Dermatology',
  'Dental Care',
  'Orthodontics',
  'Hair Care',
  'Oral Surgery',
  'Body Contouring',
  'Cosmetic'
];

const WEBSITE_INTERLINKS = [
  { label: 'Laser Hair Reduction (Full Body & Brazilian)', url: '/treatments/full-body-laser-hair-reduction' },
  { label: 'Facial Laser Hair Reduction', url: '/treatments/facial-hair-reduction' },
  { label: 'Dental Implants', url: '/dental-care/prosthodontic-care/dental-implants' },
  { label: 'Clear Aligners (Jerushaligne)', url: '/dental-care/orthodontic-care/clear-aligners-jerushaligne' },
  { label: 'Smile Designing', url: '/dental-care/cosmetic-dentistry/smile-designing' },
  { label: 'Single-Visit Root Canal', url: '/dental-care/endodontic-care/single-visit-root-canal-treatment' },
  { label: 'HydraFacial Treatment', url: '/skin-care/skin-glow-and-rejuvenation/hydrafacial' },
  { label: 'Fractional CO2 Laser', url: '/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy' },
  { label: 'Melasma & Pigmentation Care', url: '/skin-care/acne-and-pigmentation/melasma-treatment' },
  { label: 'Skin Brightening Treatment', url: '/treatments/skin-whitening-treatment' },
  { label: 'GFC Hair Therapy', url: '/hair-care/growth-factor-therapy/gfc-hair' },
  { label: 'FUE Hair Transplantation', url: '/hair-care/hair-transplant/fue-hair-transplant' },
  { label: 'Cryolipolysis Fat Reduction', url: '/body-care/fat-reduction/cryolipolysis-fat-reduction' },
  { label: 'Emsculpt Body Contouring', url: '/body-care/fat-reduction/emsculpt-body-contouring' },
  { label: 'All Medical Services', url: '/treatments' },
  { label: 'Advanced Technologies', url: '/technologies' },
  { label: 'Find Doctors', url: '/find-doctors' },
  { label: 'Book Appointment / Contact', url: '/contact' }
];

const toCleanSlug = (text = '') =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const stripHtmlText = (html = '') =>
  String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const formatTodayLabel = () =>
  new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' });

export default function BlogFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editSlug = searchParams.get('edit');

  const {
    state: form,
    setState: setForm,
    undo,
    redo,
    canUndo,
    canRedo,
    reset: resetForm
  } = useUndoRedo(EMPTY_BLOG);

  const [doctors, setDoctors] = useState([]);
  const [studioTab, setStudioTab] = useState('content'); // 'content' | 'seo' | 'preview'
  const [serpDevice, setSerpDevice] = useState('desktop'); // 'desktop' | 'mobile'
  const [loadingPost, setLoadingPost] = useState(Boolean(editSlug));
  const [loadError, setLoadError] = useState('');
  const [savingAction, setSavingAction] = useState(''); // '' | 'draft' | 'published'
  const [toast, setToast] = useState(null);
  const [slugLocked, setSlugLocked] = useState(Boolean(editSlug));

  // Editor states
  const [editorMode, setEditorMode] = useState('visual'); // 'visual' | 'html'
  const [headingDropdownOpen, setHeadingDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageTab, setImageTab] = useState('upload'); // 'upload' | 'url'
  const [imageUrlDraft, setImageUrlDraft] = useState('');
  const [imageAltDraft, setImageAltDraft] = useState('');
  const [selectedLayout, setSelectedLayout] = useState('full'); // 'full' | 'left' | 'right'
  const [uploadingBodyImg, setUploadingBodyImg] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeBlockLabel, setActiveBlockLabel] = useState('Normal');

  // Link Management states
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkFormData, setLinkFormData] = useState({ text: '', url: '', openInNewTab: false });
  const [activeLinkPopover, setActiveLinkPopover] = useState(null);
  const [activeBlockControl, setActiveBlockControl] = useState(null);
  const savedRangeRef = useRef(null);
  const editingLinkNodeRef = useRef(null);
  const replacingImgRef = useRef(null);

  // Custom Category states
  const [categoriesList, setCategoriesList] = useState(DEFAULT_CATEGORIES);
  const [showCustomCategoryInput, setShowCustomCategoryInput] = useState(false);
  const [customCategory, setCustomCategory] = useState('');

  const editorRef = useRef(null);
  const coverFileInputRef = useRef(null);
  const isInternalChange = useRef(false);

  const headingOptions = [
    { label: 'Normal', value: '<p>' },
    { label: 'H2 Section', value: '<h2>' },
    { label: 'H3 Subheading', value: '<h3>' },
    { label: 'H4 Label', value: '<h4>' },
    { label: 'Quote', value: '<blockquote>' }
  ];

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => setToast(null), 4500);
  }, []);

  // Fetch doctors, existing categories, and target article when editing
  useEffect(() => {
    doctorService.getDoctors().then((docs) => {
      if (Array.isArray(docs)) setDoctors(docs);
    }).catch(() => {});

    blogService.getBlogs().then((allBlogs) => {
      if (Array.isArray(allBlogs)) {
        const dbCategories = allBlogs
          .map((b) => b.category)
          .filter((c) => typeof c === 'string' && c.trim() !== '');
        setCategoriesList((prev) => Array.from(new Set([...prev, ...dbCategories])));
      }
    }).catch(() => {});

    if (editSlug) {
      setLoadingPost(true);
      setLoadError('');
      setSlugLocked(true);
      blogService
        .getBlogBySlug(editSlug)
        .then((blog) => {
          if (blog) {
            resetForm({
              ...EMPTY_BLOG,
              ...blog,
              author: { ...EMPTY_BLOG.author, ...(blog.author || {}) }
            });
          } else {
            setLoadError('Article not found.');
          }
        })
        .catch((err) => {
          setLoadError(err?.message || 'Failed to load blog article.');
        })
        .finally(() => setLoadingPost(false));
    } else {
      setLoadingPost(false);
      setLoadError('');
      setSlugLocked(false);
      resetForm({ ...EMPTY_BLOG, publishedDate: formatTodayLabel() });
    }
  }, [editSlug, resetForm]);

  // Sync contentEditable cleanly when external content changes or tab/mode switches back
  useEffect(() => {
    if (studioTab === 'content' && editorMode === 'visual' && editorRef.current) {
      if (isInternalChange.current) {
        isInternalChange.current = false;
        return;
      }
      const targetHtml = form.content || '<p><br></p>';
      if (editorRef.current.innerHTML !== targetHtml) {
        editorRef.current.innerHTML = targetHtml;
      }
    }
  }, [form.content, editorMode, studioTab]);

  // Word count & auto-estimated reading time metrics
  const contentStats = useMemo(() => {
    const plain = stripHtmlText(form.content);
    const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
    const mins = Math.max(1, Math.round(words / 200));
    return {
      words,
      chars: plain.length,
      suggestedReadingTime: `${mins} min read`
    };
  }, [form.content]);

  // Real-time Sanity-style SEO checks & score
  const seoChecks = useMemo(() => {
    const kw = (form.focusKeywords || '').trim().toLowerCase();
    const title = (form.title || '').trim();
    const seoTitle = (form.seoTitle || title).trim();
    const seoDesc = (form.seoDescription || form.excerpt || '').trim();
    const slug = (form.slug || '').trim().toLowerCase();
    const bodyText = stripHtmlText(form.content).toLowerCase();
    const first100 = bodyText.split(/\s+/).slice(0, 100).join(' ');
    const hasH2 = /<h2\b/i.test(form.content || '');
    const hasInternalLink = /href=["']\//i.test(form.content || '');

    const checks = [
      {
        label: 'Focus keyword set',
        ok: kw.length >= 3,
        hint: kw ? `Target: "${kw}"` : 'Add a primary search phrase patients type on Google'
      },
      {
        label: 'SEO Title optimal length (35–65 chars)',
        ok: seoTitle.length >= 35 && seoTitle.length <= 65,
        hint: `${seoTitle.length} chars (ideal 40–62 chars)`
      },
      {
        label: 'Meta Description optimal length (110–160 chars)',
        ok: seoDesc.length >= 110 && seoDesc.length <= 160,
        hint: `${seoDesc.length} chars (ideal 120–155 chars)`
      },
      {
        label: 'Focus keyword in SEO Title or Headline',
        ok: Boolean(kw) && (seoTitle.toLowerCase().includes(kw) || title.toLowerCase().includes(kw)),
        hint: 'Helps Google match query intent immediately'
      },
      {
        label: 'Focus keyword in URL Slug & Intro',
        ok:
          Boolean(kw) &&
          (slug.includes(kw.replace(/\s+/g, '-')) || first100.includes(kw)),
        hint: 'Include your primary term cleanly in /blog/<slug> & intro'
      },
      {
        label: 'Structured H2 headings & Internal treatment link',
        ok: hasH2 && hasInternalLink,
        hint: !hasH2
          ? 'Add H2 section headings for Table of Contents'
          : !hasInternalLink
          ? 'Link at least 1 Jerush treatment or /contact page'
          : 'Great structure & internal equity link detected'
      },
      {
        label: 'Article depth (500+ words) & Featured Cover Image',
        ok: contentStats.words >= 500 && Boolean((form.featuredImage || '').trim()),
        hint: `${contentStats.words} words • ${form.featuredImage ? 'Cover attached' : 'Missing cover image'}`
      }
    ];

    const passed = checks.filter((c) => c.ok).length;
    const score = Math.round((passed / checks.length) * 100);
    return { checks, passed, total: checks.length, score };
  }, [form, contentStats.words]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'title' && !slugLocked) {
        next.slug = toCleanSlug(value);
      }
      return next;
    });
  };

  const handleSwitchMode = (newMode) => {
    if (newMode === editorMode) return;
    if (newMode === 'html') {
      if (editorRef.current) {
        setForm((prev) => ({ ...prev, content: editorRef.current.innerHTML }));
      }
      setEditorMode('html');
    } else {
      setEditorMode('visual');
    }
  };

  const handleVisualInput = () => {
    if (editorRef.current) {
      isInternalChange.current = true;
      const html = editorRef.current.innerHTML;
      setForm((prev) => ({ ...prev, content: html }));
    }
  };

  const syncActiveBlockLabel = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.current) return;
    let node = sel.anchorNode;
    while (node && node !== editorRef.current) {
      if (node.nodeType === 1) {
        const tag = node.tagName.toLowerCase();
        if (tag === 'h1') return setActiveBlockLabel('H1');
        if (tag === 'h2') return setActiveBlockLabel('H2 Section');
        if (tag === 'h3') return setActiveBlockLabel('H3 Subheading');
        if (tag === 'h4') return setActiveBlockLabel('H4 Label');
        if (tag === 'blockquote') return setActiveBlockLabel('Quote');
        if (tag === 'p') return setActiveBlockLabel('Normal');
      }
      node = node.parentNode;
    }
  };

  const openLinkModal = (existingLinkNode = null) => {
    setActiveLinkPopover(null);
    const sel = window.getSelection();

    if (existingLinkNode) {
      editingLinkNodeRef.current = existingLinkNode;
      setLinkFormData({
        text: existingLinkNode.textContent || '',
        url: existingLinkNode.getAttribute('href') || '',
        openInNewTab: existingLinkNode.getAttribute('target') === '_blank'
      });
      savedRangeRef.current = null;
    } else {
      editingLinkNodeRef.current = null;
      let selectedText = '';
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        const parentLink =
          range.commonAncestorContainer?.nodeType === 1
            ? range.commonAncestorContainer.closest('a')
            : range.commonAncestorContainer?.parentElement?.closest('a');

        if (parentLink && editorRef.current?.contains(parentLink)) {
          editingLinkNodeRef.current = parentLink;
          setLinkFormData({
            text: parentLink.textContent || '',
            url: parentLink.getAttribute('href') || '',
            openInNewTab: parentLink.getAttribute('target') === '_blank'
          });
          savedRangeRef.current = null;
          setLinkModalOpen(true);
          return;
        }
        savedRangeRef.current = range.cloneRange();
        selectedText = range.toString();
      }
      setLinkFormData({ text: selectedText, url: '', openInNewTab: false });
    }
    setLinkModalOpen(true);
  };

  const handleSaveLink = () => {
    const rawUrl = (linkFormData.url || '').trim();
    if (!rawUrl) return;

    let normalizedUrl = rawUrl;
    if (
      !normalizedUrl.startsWith('http://') &&
      !normalizedUrl.startsWith('https://') &&
      !normalizedUrl.startsWith('/') &&
      !normalizedUrl.startsWith('#') &&
      !normalizedUrl.startsWith('mailto:') &&
      !normalizedUrl.startsWith('tel:')
    ) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    const textToDisplay = linkFormData.text?.trim() || normalizedUrl;

    if (editingLinkNodeRef.current && editorRef.current?.contains(editingLinkNodeRef.current)) {
      const a = editingLinkNodeRef.current;
      a.setAttribute('href', normalizedUrl);
      a.textContent = textToDisplay;
      if (linkFormData.openInNewTab) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      } else {
        a.removeAttribute('target');
        a.removeAttribute('rel');
      }
      editingLinkNodeRef.current = null;
    } else if (savedRangeRef.current && editorRef.current) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);

      const a = document.createElement('a');
      a.href = normalizedUrl;
      a.textContent = textToDisplay;
      if (linkFormData.openInNewTab) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }

      savedRangeRef.current.deleteContents();
      savedRangeRef.current.insertNode(a);

      const newRange = document.createRange();
      newRange.setStartAfter(a);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
    } else if (editorRef.current) {
      editorRef.current.focus();
      const targetBlank = linkFormData.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
      insertHTMLAtCursor(`<a href="${normalizedUrl}"${targetBlank}>${textToDisplay}</a>&nbsp;`);
    }

    handleVisualInput();
    setLinkModalOpen(false);
  };

  const handleUnlink = (linkNode = null) => {
    const targetLink = linkNode || editingLinkNodeRef.current;
    if (targetLink && editorRef.current?.contains(targetLink)) {
      const textNode = document.createTextNode(targetLink.textContent || '');
      targetLink.parentNode?.replaceChild(textNode, targetLink);
      handleVisualInput();
    }
    setActiveLinkPopover(null);
    setLinkModalOpen(false);
  };

  const detectBlockLabel = (el) => {
    if (!el) return 'Block';
    const tagged = el.getAttribute?.('data-blog-block');
    if (tagged === 'split') return 'Image + Text Split';
    if (tagged === 'table' || el.tagName === 'TABLE') return 'Comparison Table';
    if (tagged === 'callout') return 'Clinical Callout';
    if (tagged === 'faq') return 'FAQ Accordion Block';
    if (tagged === 'image' || el.classList?.contains('blog-img-wrapper')) return 'Image Block';
    if (el.tagName === 'BLOCKQUOTE') return 'Pull Quote';
    if (el.tagName === 'H2') return 'Section Heading';
    if (el.classList?.contains('grid')) return 'Image + Text Split';
    if (el.classList?.contains('border-l-4')) return 'Clinical Callout';
    return 'Section Block';
  };

  const findManagedBlock = (startNode) => {
    if (!startNode || !editorRef.current) return null;
    let node = startNode.nodeType === 1 ? startNode : startNode.parentElement;
    while (node && node !== editorRef.current) {
      if (
        node.hasAttribute?.('data-blog-block') ||
        node.classList?.contains('blog-img-wrapper') ||
        node.tagName === 'TABLE' ||
        node.tagName === 'BLOCKQUOTE' ||
        (node.tagName === 'DIV' &&
          (node.classList?.contains('grid') ||
            node.classList?.contains('border-l-4') ||
            node.classList?.contains('my-6'))) ||
        node.tagName === 'H2'
      ) {
        return node;
      }
      node = node.parentElement;
    }
    return null;
  };

  const refreshBlockOverlay = (blockEl) => {
    if (!blockEl || !editorRef.current || !editorRef.current.contains(blockEl)) {
      setActiveBlockControl(null);
      return;
    }
    const blockRect = blockEl.getBoundingClientRect();
    const editorRect = editorRef.current.getBoundingClientRect();
    const topPos = Math.max(8, blockRect.top - editorRect.top + 8);
    const imgInside = blockEl.querySelector?.('img') || null;
    const isFaq =
      blockEl.getAttribute?.('data-blog-block') === 'faq' ||
      (blockEl.tagName === 'H2' &&
        (blockEl.id === 'faq' ||
          blockEl.id === 'faqs' ||
          (blockEl.textContent || '').toLowerCase().includes('frequently asked')));

    setActiveBlockControl({
      element: blockEl,
      label: detectBlockLabel(blockEl),
      top: topPos,
      hasImage: Boolean(imgInside),
      imgElement: imgInside,
      isFaq
    });
  };

  const handleEditorClick = (e) => {
    syncActiveBlockLabel();
    const linkEl = e.target.closest('a');
    if (linkEl && editorRef.current?.contains(linkEl)) {
      e.preventDefault();
      const rect = linkEl.getBoundingClientRect();
      const editorRect = editorRef.current.getBoundingClientRect();
      setActiveLinkPopover({
        element: linkEl,
        url: linkEl.getAttribute('href') || '',
        text: linkEl.textContent || '',
        top: rect.bottom - editorRect.top + editorRef.current.scrollTop + 6,
        left: Math.max(8, Math.min(rect.left - editorRect.left, Math.max(40, editorRect.width - 280)))
      });
    } else if (activeLinkPopover) {
      setActiveLinkPopover(null);
    }

    const blockEl = findManagedBlock(e.target);
    refreshBlockOverlay(blockEl);
  };

  const moveSelectedBlock = (direction) => {
    const el = activeBlockControl?.element;
    if (!el || !editorRef.current?.contains(el)) return;
    if (direction === 'up' && el.previousElementSibling) {
      el.parentNode.insertBefore(el, el.previousElementSibling);
    } else if (direction === 'down' && el.nextElementSibling) {
      el.parentNode.insertBefore(el.nextElementSibling, el);
    }
    handleVisualInput();
    window.requestAnimationFrame(() => refreshBlockOverlay(el));
  };

  const duplicateSelectedBlock = () => {
    const el = activeBlockControl?.element;
    if (!el || !editorRef.current?.contains(el)) return;
    const clone = el.cloneNode(true);
    el.parentNode.insertBefore(clone, el.nextElementSibling);
    handleVisualInput();
    window.requestAnimationFrame(() => refreshBlockOverlay(clone));
    showToast('success', 'Section block duplicated.');
  };

  const deleteSelectedBlock = () => {
    const el = activeBlockControl?.element;
    if (!el || !editorRef.current?.contains(el)) return;

    // If deleting a flat H2 FAQ heading (legacy format), also clean trailing Q&A pairs until next H2
    if (el.tagName === 'H2' && activeBlockControl?.isFaq) {
      const toRemove = [el];
      let sib = el.nextElementSibling;
      while (sib && sib.tagName !== 'H2') {
        toRemove.push(sib);
        sib = sib.nextElementSibling;
      }
      toRemove.forEach((node) => node.remove());
    } else {
      el.remove();
    }

    setActiveBlockControl(null);
    setActiveLinkPopover(null);
    handleVisualInput();
    showToast('success', 'Section removed (use Undo if needed).');
  };

  const addFaqItemToSelectedBlock = () => {
    const el = activeBlockControl?.element;
    if (!el || !editorRef.current?.contains(el)) return;
    const html = `<h3>New clinical question?</h3><p>Provide a clear, reassuring doctor answer here.</p>`;
    if (el.getAttribute?.('data-blog-block') === 'faq') {
      el.insertAdjacentHTML('beforeend', html);
    } else {
      let targetAfter = el;
      let sib = el.nextElementSibling;
      while (sib && sib.tagName !== 'H2') {
        targetAfter = sib;
        sib = sib.nextElementSibling;
      }
      targetAfter.insertAdjacentHTML('afterend', html);
    }
    handleVisualInput();
    window.requestAnimationFrame(() => refreshBlockOverlay(el));
  };

  const handlePaste = (e) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData) return;

    const html = clipboardData.getData('text/html');
    if (html && (html.includes('docs-internal-guid') || html.includes('MsoNormal'))) {
      e.preventDefault();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      doc.querySelectorAll('span, p, div').forEach((el) => {
        el.removeAttribute('id');
        el.style.removeProperty('font-family');
        el.style.removeProperty('font-size');
        el.style.removeProperty('background-color');
        el.style.removeProperty('line-height');
        el.style.removeProperty('white-space');
      });
      insertHTMLAtCursor(doc.body.innerHTML);
      handleVisualInput();
    }
  };

  const execFormatter = (command, value = null) => {
    if (editorRef.current) editorRef.current.focus();
    document.execCommand(command, false, value);
    syncActiveBlockLabel();
    handleVisualInput();
  };

  const insertHTMLAtCursor = (html) => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      const el = document.createElement('div');
      el.innerHTML = html;
      const frag = document.createDocumentFragment();
      let node;
      let lastNode;
      while ((node = el.firstChild)) {
        lastNode = frag.appendChild(node);
      }
      range.insertNode(frag);
      if (lastNode) {
        const newRange = range.cloneRange();
        newRange.setStartAfter(lastNode);
        newRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(newRange);
      }
    } else if (editorRef.current) {
      editorRef.current.insertAdjacentHTML('beforeend', html);
    }
  };

  const insertCustomBlock = (type) => {
    let html = '';
    if (type === 'table') {
      html = `
        <table data-blog-block="table">
          <thead>
            <tr>
              <th>Comparison Factor</th>
              <th>Clinical Treatment (Jerush)</th>
              <th>Conventional Option</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Precision &amp; Comfort</strong></td>
              <td>Guided specialist protocol with minimal downtime</td>
              <td>Variable comfort and slower recovery</td>
            </tr>
            <tr>
              <td><strong>Result Longevity</strong></td>
              <td>Long-term clinical stability</td>
              <td>Frequent repeat upkeep</td>
            </tr>
          </tbody>
        </table>
        <p><br></p>
      `;
    } else if (type === 'split') {
      html = `
        <div data-blog-block="split" class="my-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <img src="/images/infrastructure/centres-of-excellence.webp" class="rounded-2xl object-cover w-full h-56" alt="Clinical care at Jerush Centre" />
          </div>
          <div>
            <h3>Key Clinical Advantage</h3>
            <p>Add your concise clinical overview here explaining how this treatment benefits patients safely and comfortably.</p>
          </div>
        </div>
        <p><br></p>
      `;
    } else if (type === 'faq') {
      html = `
        <div data-blog-block="faq" class="my-6 space-y-2 border border-dashed border-sky-200 rounded-2xl p-4 bg-sky-50/20">
          <h2 id="faq">Frequently Asked Questions</h2>
          <h3>Is this procedure painful or safe for sensitive skin/teeth?</h3>
          <p>Describe your specialist safety checks, numbing or cooling comfort, and typical recovery experience.</p>
          <h3>How many sessions or visits does treatment require?</h3>
          <p>Outline the typical visit count, spacing between appointments, and consultation guidance.</p>
          <h3>Who can I consult across your Regional Centres?</h3>
          <p>Patients can book an appointment at our Thuckalay, Chennai, Trichy, or UAE Centres via our <a href="/contact">Contact page</a>.</p>
        </div>
        <p><br></p>
      `;
    } else if (type === 'callout') {
      html = `
        <div data-blog-block="callout" class="my-6 border-l-4 border-brandSky bg-sky-50/70 rounded-r-2xl px-5 py-4">
          <p class="text-slate-800 text-sm font-semibold leading-relaxed mb-0"><strong>Clinical Highlight:</strong> Summarize an important safety takeaway, patient prep step, or doctor recommendation.</p>
        </div>
        <p><br></p>
      `;
    } else if (type === 'sectionHeading') {
      html = `<h2 data-blog-block="heading">New Clinical Section Heading</h2><p>Start writing this section with clear, helpful guidance for patients...</p>`;
    }

    if (editorRef.current) {
      editorRef.current.focus();
      insertHTMLAtCursor(html);
      handleVisualInput();
    }
  };

  const buildImageHtml = (srcUrl, altText) => {
    const safeAlt = (altText || 'Jerush clinical image').replace(/"/g, '&quot;');
    if (selectedLayout === 'full') {
      return `
        <div data-blog-block="image" class="blog-img-wrapper max-w-2xl mx-auto my-6 rounded-2xl overflow-hidden shadow-sm border border-slate-100 bg-slate-50 p-1">
          <img src="${srcUrl}" class="w-full h-auto object-cover rounded-xl" alt="${safeAlt}" />
        </div>
        <p><br></p>
      `;
    }
    if (selectedLayout === 'left') {
      return `
        <div data-blog-block="split" class="my-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div class="blog-img-wrapper">
            <img src="${srcUrl}" class="rounded-2xl object-cover w-full h-auto" alt="${safeAlt}" />
          </div>
          <div>
            <h3>Section Heading</h3>
            <p>Describe this clinical stage or comparison clearly beside the visual.</p>
          </div>
        </div>
        <p><br></p>
      `;
    }
    return `
      <div data-blog-block="split" class="my-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div>
          <h3>Section Heading</h3>
          <p>Describe this clinical stage or comparison clearly beside the visual.</p>
        </div>
        <div class="blog-img-wrapper">
          <img src="${srcUrl}" class="rounded-2xl object-cover w-full h-auto" alt="${safeAlt}" />
        </div>
      </div>
      <p><br></p>
    `;
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      showToast('error', 'Please select a valid WebP, PNG, or JPEG image.');
      return;
    }
    setUploadingCover(true);
    try {
      const compressed = await compressImageFile(file, 1400, 0.84);
      const res = await blogService.uploadBlogImage(compressed.blob, compressed.url, compressed.name);
      if (res?.url) {
        setForm((prev) => ({ ...prev, featuredImage: res.url }));
        showToast('success', 'Cover image optimized & uploaded.');
      }
    } catch (err) {
      showToast('error', err?.message || 'Cover image upload failed.');
    } finally {
      setUploadingCover(false);
      if (coverFileInputRef.current) coverFileInputRef.current.value = '';
    }
  };

  const handleLocalImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      showToast('error', 'Please choose a WebP, PNG, or JPEG image.');
      return;
    }
    setUploadingBodyImg(true);
    try {
      const compressed = await compressImageFile(file, 1200, 0.82);
      const res = await blogService.uploadBlogImage(compressed.blob, compressed.url, compressed.name);
      if (res?.url && editorRef.current) {
        const cleanAlt = imageAltDraft || file.name.replace(/\.[^.]+$/, '');
        if (replacingImgRef.current && editorRef.current.contains(replacingImgRef.current)) {
          replacingImgRef.current.setAttribute('src', res.url);
          if (cleanAlt) replacingImgRef.current.setAttribute('alt', cleanAlt);
          replacingImgRef.current = null;
          handleVisualInput();
          showToast('success', 'Block image replaced.');
        } else {
          editorRef.current.focus();
          insertHTMLAtCursor(buildImageHtml(res.url, cleanAlt));
          handleVisualInput();
          showToast('success', 'Image inserted into article.');
        }
        setImageModalOpen(false);
        setImageAltDraft('');
      }
    } catch (err) {
      showToast('error', err?.message || 'Image upload failed.');
    } finally {
      setUploadingBodyImg(false);
    }
  };

  const handleImageUrlInsert = () => {
    const cleanUrl = imageUrlDraft.trim();
    if (!cleanUrl) return;
    if (editorRef.current) {
      const cleanAlt = imageAltDraft || form.title || 'Jerush clinical image';
      if (replacingImgRef.current && editorRef.current.contains(replacingImgRef.current)) {
        replacingImgRef.current.setAttribute('src', cleanUrl);
        replacingImgRef.current.setAttribute('alt', cleanAlt);
        replacingImgRef.current = null;
        handleVisualInput();
        showToast('success', 'Block image updated.');
      } else {
        editorRef.current.focus();
        insertHTMLAtCursor(buildImageHtml(cleanUrl, cleanAlt));
        handleVisualInput();
      }
    }
    setImageModalOpen(false);
    setImageUrlDraft('');
    setImageAltDraft('');
  };

  const handleAuthorSelect = (e) => {
    const selectedName = e.target.value;
    if (!selectedName) {
      setForm((prev) => ({ ...prev, author: { ...EMPTY_BLOG.author } }));
      return;
    }
    const doc = doctors.find((d) => d.name === selectedName);
    if (doc) {
      setForm((prev) => ({
        ...prev,
        author: {
          name: doc.name,
          qualification: doc.qualification || '',
          specialization: doc.role || '',
          bio: doc.bio || '',
          image: doc.image || doc.fallbackImg || ''
        }
      }));
    }
  };

  const handleSave = async (overrideStatus = null) => {
    const cleanTitle = (form.title || '').trim();
    const cleanSlug = toCleanSlug(form.slug || cleanTitle);
    if (!cleanTitle) {
      showToast('error', 'Please enter an article title before saving.');
      setStudioTab('content');
      return;
    }
    if (!cleanSlug) {
      showToast('error', 'Please enter a valid URL slug before saving.');
      setStudioTab('content');
      return;
    }

    const latestContent =
      studioTab === 'content' && editorMode === 'visual' && editorRef.current
        ? editorRef.current.innerHTML
        : form.content;

    const finalStatus = overrideStatus || form.status || 'draft';
    const payload = {
      ...form,
      title: cleanTitle,
      slug: cleanSlug,
      content: latestContent,
      status: finalStatus,
      publishedDate: (form.publishedDate || '').trim() || formatTodayLabel(),
      readingTime: (form.readingTime || '').trim() || contentStats.suggestedReadingTime
    };

    setSavingAction(finalStatus);
    try {
      if (editSlug) {
        await blogService.updateBlog(editSlug, payload);
      } else {
        await blogService.addBlog(payload);
      }
      showToast(
        'success',
        finalStatus === 'published'
          ? 'Article published cleanly!'
          : 'Draft saved cleanly!'
      );
      setTimeout(() => navigate('/admin/blog'), 700);
    } catch (err) {
      showToast('error', err?.message || 'Failed to save blog post.');
    } finally {
      setSavingAction('');
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-brandSky focus:ring-2 focus:ring-brandSky/15 transition-all';
  const labelCls =
    'text-[10px] font-headline font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 block';

  const previewTitle = (form.seoTitle || form.title || 'Your Article SEO Title | Jerush').trim();
  const previewDesc = (
    form.seoDescription ||
    form.excerpt ||
    'Write a compelling clinical summary (120–155 characters) explaining patient benefits, safety, and booking options.'
  ).trim();
  const previewSlug = form.slug || 'your-article-slug';

  if (loadingPost) {
    return (
      <div className="flex flex-col items-center justify-center h-80 gap-3 bg-white/70 dark:bg-slate-900/70 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="w-8 h-8 border-3 border-brandBlue border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Loading Article into Studio...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-lg mx-auto mt-12 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/50 rounded-2xl p-8 text-center space-y-4 shadow-sm">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
        <h2 className="font-headline font-bold text-base text-slate-900 dark:text-white">Could not load article</h2>
        <p className="text-xs text-slate-500">{loadError}</p>
        <button
          type="button"
          onClick={() => navigate('/admin/blog')}
          className="px-4 py-2 rounded-xl bg-brandBlue text-white text-xs font-bold cursor-pointer"
        >
          Back to Blog Studio
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 relative z-10 text-left">
      {/* Sanity-Style Sticky Studio Top Bar */}
      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/admin/blog')}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            title="Back to Articles"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  form.status === 'published' ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
              <h1 className="font-headline font-extrabold text-base sm:text-lg text-slate-900 dark:text-white truncate">
                {form.title || (editSlug ? 'Edit Article' : 'Untitled Article')}
              </h1>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium truncate">
              {contentStats.words} words • {contentStats.suggestedReadingTime} • SEO {seoChecks.score}%
            </p>
          </div>
        </div>

        {/* Studio Document Tabs */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200/80 dark:border-slate-800">
            {[
              { id: 'content', label: 'Content', icon: FileText },
              { id: 'seo', label: `SEO & SERP (${seoChecks.score}%)`, icon: Globe },
              { id: 'preview', label: 'Preview', icon: Eye }
            ].map((tab) => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStudioTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-headline font-bold transition-all cursor-pointer ${
                    studioTab === tab.id
                      ? 'bg-white dark:bg-slate-800 text-brandBlue dark:text-brandSky shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={Boolean(savingAction)}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-brandSky rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {savingAction === 'draft' ? 'Saving...' : 'Save Draft'}
          </button>

          <button
            type="button"
            disabled={Boolean(savingAction)}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {savingAction === 'published' ? 'Publishing...' : form.status === 'published' ? 'Update Live' : 'Publish'}
          </button>
        </div>
      </div>

      {/* Inline Toast Feedback */}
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

      {/* TAB 1: CONTENT EDITOR + INSPECTOR */}
      {studioTab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left 8 Cols: Sanity-Style Structured Document Fields */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-sm">
              <div>
                <label className={labelCls}>Article Headline (H1) *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Brazilian Laser Hair Removal in India: Safety, Privacy & Cost Guide"
                  className={`${inputCls} !text-base !py-3 font-headline font-bold`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] font-headline font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    URL Slug *
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, slug: toCleanSlug(prev.title) }))}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-brandSky hover:underline cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Generate from title
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlugLocked((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                      title={slugLocked ? 'Unlock slug auto-sync' : 'Lock slug'}
                    >
                      {slugLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      {slugLocked ? 'Locked' : 'Unlocked'}
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5">
                  <span className="font-mono shrink-0">/blog/</span>
                  <input
                    name="slug"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugLocked(true);
                      setForm((prev) => ({ ...prev, slug: toCleanSlug(e.target.value) }));
                    }}
                    placeholder="article-url-slug"
                    className="bg-transparent outline-none text-slate-800 dark:text-slate-100 flex-1 font-mono font-semibold"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] font-headline font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Clinical Summary / Excerpt
                  </label>
                  <span className="text-[10px] text-slate-400 font-semibold">{(form.excerpt || '').length} chars</span>
                </div>
                <textarea
                  name="excerpt"
                  value={form.excerpt}
                  onChange={handleChange}
                  placeholder="Concise 2-sentence summary shown in hero header and Google search snippets..."
                  rows={2}
                  className={`${inputCls} resize-y min-h-[64px]`}
                />
              </div>

              {/* Body Block Editor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className={labelCls}>Portable Body &amp; Rich Blocks</label>
                  <div className="flex gap-1 p-0.5 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200/80 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleSwitchMode('visual')}
                      className={`px-3 py-1 rounded-lg text-[10px] font-headline font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        editorMode === 'visual'
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      Visual Blocks
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchMode('html')}
                      className={`px-3 py-1 rounded-lg text-[10px] font-headline font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        editorMode === 'html'
                          ? 'bg-gradient-to-r from-brandBlue to-brandSky text-white shadow-xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      HTML Source
                    </button>
                  </div>
                </div>

                {editorMode === 'visual' ? (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-950/50 shadow-xs">
                    {/* Clean Studio Toolbar */}
                    <div className="sticky top-0 z-30 flex flex-wrap items-center gap-1 p-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-sm select-none">
                      <button
                        type="button"
                        onClick={undo}
                        disabled={!canUndo}
                        className={`p-1.5 rounded-lg transition-colors ${
                          canUndo
                            ? 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer'
                            : 'text-slate-300 dark:text-slate-700 cursor-not-allowed'
                        }`}
                        title="Undo"
                      >
                        <Undo className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={redo}
                        disabled={!canRedo}
                        className={`p-1.5 rounded-lg transition-colors ${
                          canRedo
                            ? 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer'
                            : 'text-slate-300 dark:text-slate-700 cursor-not-allowed'
                        }`}
                        title="Redo"
                      >
                        <Redo className="w-3.5 h-3.5" />
                      </button>

                      <div className="h-5 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1" />

                      {/* Heading Block Switcher */}
                      <div className={`relative ${headingDropdownOpen ? 'z-50' : 'z-10'}`}>
                        <button
                          type="button"
                          onClick={() => setHeadingDropdownOpen(!headingDropdownOpen)}
                          className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 min-w-[110px] cursor-pointer"
                        >
                          <span className="truncate">{activeBlockLabel}</span>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </button>
                        {headingDropdownOpen && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setHeadingDropdownOpen(false)} />
                            <div className="absolute top-full left-0 mt-1 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-50 p-1 space-y-0.5">
                              {headingOptions.map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => {
                                    execFormatter('formatBlock', opt.value);
                                    setActiveBlockLabel(opt.label);
                                    setHeadingDropdownOpen(false);
                                  }}
                                  className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>

                      <div className="h-5 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1" />

                      <button
                        type="button"
                        onClick={() => execFormatter('bold')}
                        className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-200 font-black text-xs min-w-[28px] cursor-pointer"
                        title="Bold"
                      >
                        B
                      </button>
                      <button
                        type="button"
                        onClick={() => execFormatter('italic')}
                        className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-200 font-serif italic text-xs min-w-[28px] cursor-pointer"
                        title="Italic"
                      >
                        I
                      </button>
                      <button
                        type="button"
                        onClick={() => execFormatter('underline')}
                        className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-200 cursor-pointer"
                        title="Underline"
                      >
                        <Underline className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => execFormatter('insertUnorderedList')}
                        className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-200 cursor-pointer"
                        title="Bullet List"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.007 5.25h-.007v-.008h.007V12Zm-.007 5.25h.007v.008H3.75v-.008Z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => execFormatter('insertOrderedList')}
                        className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-200 cursor-pointer"
                        title="Numbered List"
                      >
                        <ListOrdered className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => execFormatter('removeFormat')}
                        className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 cursor-pointer"
                        title="Clear Formatting"
                      >
                        <RemoveFormatting className="w-3.5 h-3.5" />
                      </button>

                      <div className="h-5 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1" />

                      <button
                        type="button"
                        onMouseDown={() => {
                          const sel = window.getSelection();
                          if (sel && sel.rangeCount > 0) savedRangeRef.current = sel.getRangeAt(0).cloneRange();
                        }}
                        onClick={() => openLinkModal()}
                        className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-200 cursor-pointer"
                        title="Insert / Edit Link"
                      >
                        <LinkIcon className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          replacingImgRef.current = null;
                          setImageUrlDraft('');
                          setImageAltDraft('');
                          setImageModalOpen(true);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-200 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                        title="Insert Image"
                      >
                        <Upload className="w-3.5 h-3.5 text-brandSky" />
                        Image
                      </button>

                      {/* Portable Sanity-Style Blocks Menu */}
                      <div className={`relative ${moreDropdownOpen ? 'z-50' : 'z-10'}`}>
                        <button
                          type="button"
                          onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                          className="flex items-center gap-1 px-2.5 py-1 bg-brandBlue/10 text-brandBlue dark:bg-brandBlue/20 dark:text-brandSky rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Insert Block
                        </button>
                        {moreDropdownOpen && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setMoreDropdownOpen(false)} />
                            <div className="absolute top-full left-0 mt-1 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-1.5 space-y-1">
                              {[
                                { id: 'sectionHeading', badge: 'H2', label: 'Section Heading', color: 'text-brandBlue bg-sky-50' },
                                { id: 'table', badge: 'VS', label: 'Comparison Table', color: 'text-emerald-700 bg-emerald-50' },
                                { id: 'split', badge: '↔', label: 'Image + Text Split', color: 'text-purple-700 bg-purple-50' },
                                { id: 'callout', badge: '★', label: 'Clinical Callout Box', color: 'text-sky-700 bg-sky-50' },
                                { id: 'faq', badge: '?', label: 'Structured FAQ Accordion', color: 'text-amber-700 bg-amber-50' }
                              ].map((blk) => (
                                <button
                                  key={blk.id}
                                  type="button"
                                  onClick={() => {
                                    insertCustomBlock(blk.id);
                                    setMoreDropdownOpen(false);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-left font-bold cursor-pointer"
                                >
                                  <span className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-extrabold ${blk.color}`}>
                                    {blk.badge}
                                  </span>
                                  <span>{blk.label}</span>
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>

                      <div className="ml-auto">
                        <button
                          type="button"
                          onClick={() => setIsFullscreen(!isFullscreen)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            isFullscreen ? 'text-brandBlue bg-sky-50 dark:bg-slate-800' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                          }`}
                          title="Toggle Focus Mode"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75v4.5m0-4.5h-4.5m4.5 0L15 9M20.25 20.25v-4.5m0 4.5h-4.5m4.5 0L15 15" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Visual Editable Area */}
                    <div
                      className={`relative p-3 bg-white dark:bg-slate-950 ${
                        isFullscreen ? 'fixed inset-0 z-[9999] bg-slate-950/95 p-6 sm:p-10 flex flex-col' : ''
                      }`}
                    >
                      {isFullscreen && (
                        <div className="max-w-4xl mx-auto w-full flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
                          <span className="text-white font-headline font-bold text-sm">Sanity Focus Writing Mode</span>
                          <button
                            type="button"
                            onClick={() => setIsFullscreen(false)}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                          >
                            Exit Focus Mode
                          </button>
                        </div>
                      )}

                      {/* Floating Sanity-Style Block Controls (Move / Replace Photo / Duplicate / Delete Entire Section) */}
                      {activeBlockControl && (
                        <div
                          style={{ top: `${activeBlockControl.top}px` }}
                          className="sticky sm:absolute right-5 z-40 inline-flex flex-wrap items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900/95 text-white border border-slate-700 shadow-xl text-[11px] font-headline font-bold mb-2 ml-auto"
                        >
                          <span className="text-brandSky px-1.5 uppercase tracking-wider text-[10px]">
                            {activeBlockControl.label}
                          </span>
                          <div className="h-3.5 w-[1px] bg-slate-700 mx-0.5" />
                          <button
                            type="button"
                            onClick={() => moveSelectedBlock('up')}
                            className="p-1 hover:bg-slate-800 rounded-lg text-slate-200 cursor-pointer"
                            title="Move block up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSelectedBlock('down')}
                            className="p-1 hover:bg-slate-800 rounded-lg text-slate-200 cursor-pointer"
                            title="Move block down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          {activeBlockControl.hasImage && activeBlockControl.imgElement && (
                            <button
                              type="button"
                              onClick={() => {
                                replacingImgRef.current = activeBlockControl.imgElement;
                                setImageUrlDraft(activeBlockControl.imgElement.getAttribute('src') || '');
                                setImageAltDraft(activeBlockControl.imgElement.getAttribute('alt') || '');
                                setImageModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 hover:bg-slate-800 text-sky-300 rounded-lg cursor-pointer"
                              title="Replace image inside this block"
                            >
                              <ImageIcon className="w-3 h-3" />
                              Replace Photo
                            </button>
                          )}
                          {activeBlockControl.isFaq && (
                            <button
                              type="button"
                              onClick={addFaqItemToSelectedBlock}
                              className="inline-flex items-center gap-1 px-2 py-1 hover:bg-slate-800 text-emerald-300 rounded-lg cursor-pointer"
                              title="Append a FAQ question inside this FAQ block"
                            >
                              <Plus className="w-3 h-3" /> Add Q&amp;A
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={duplicateSelectedBlock}
                            className="p-1 hover:bg-slate-800 rounded-lg text-slate-200 cursor-pointer"
                            title="Duplicate block"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={deleteSelectedBlock}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white rounded-lg cursor-pointer transition-colors"
                            title="Delete entire section / block"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete Block
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveBlockControl(null)}
                            className="p-1 text-slate-400 hover:text-white cursor-pointer"
                            title="Hide block controls"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <div
                        ref={editorRef}
                        contentEditable={true}
                        onInput={handleVisualInput}
                        onKeyUp={syncActiveBlockLabel}
                        onClick={handleEditorClick}
                        onPaste={handlePaste}
                        className={`blog-content-area min-h-[680px] pb-24 outline-none overflow-y-auto p-6 bg-slate-50/40 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 ${
                          isFullscreen ? 'max-w-4xl mx-auto w-full flex-1 bg-white dark:bg-slate-900 p-8' : 'max-h-[840px]'
                        }`}
                      />

                      {activeLinkPopover && (
                        <div
                          style={{ top: `${activeLinkPopover.top}px`, left: `${activeLinkPopover.left}px` }}
                          className="absolute z-50 flex items-center gap-1.5 p-1.5 bg-slate-900 text-white border border-slate-700 rounded-xl shadow-2xl text-xs"
                        >
                          <span className="max-w-[160px] truncate text-[11px] text-slate-300 font-mono pl-1.5">
                            {activeLinkPopover.url}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const u = activeLinkPopover.url;
                              window.open(u.startsWith('/') || u.startsWith('http') ? u : `https://${u}`, '_blank', 'noopener,noreferrer');
                            }}
                            className="px-1.5 py-1 hover:bg-slate-800 text-brandSky rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <ExternalLink className="w-3 h-3" /> Open
                          </button>
                          <button
                            type="button"
                            onClick={() => openLinkModal(activeLinkPopover.element)}
                            className="px-1.5 py-1 hover:bg-slate-800 text-slate-200 rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUnlink(activeLinkPopover.element)}
                            className="px-1.5 py-1 hover:bg-red-950/60 text-red-400 rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            <Unlink className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveLinkPopover(null)}
                            className="p-1 text-slate-400 hover:text-white cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <textarea
                    name="content"
                    value={form.content}
                    onChange={handleChange}
                    placeholder="<h2>Section Heading</h2><p>Write semantic article HTML...</p>"
                    rows={26}
                    className={`${inputCls} resize-y min-h-[680px] pb-16 font-mono text-[11px] leading-relaxed`}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Right 4 Cols: Sanity-Style Document Inspector */}
          <div className="lg:col-span-4 space-y-5">
            {/* Quick SEO Health Card */}
            <div className="bg-gradient-to-br from-slate-900 to-[#0E2752] text-white rounded-2xl p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-headline font-bold uppercase tracking-widest text-brandSky">
                  <Sparkles className="w-3.5 h-3.5" /> SEO Health Score
                </span>
                <span className="font-headline font-black text-lg text-white">{seoChecks.score}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brandSky to-emerald-400 transition-all duration-300"
                  style={{ width: `${seoChecks.score}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-300">
                {seoChecks.passed} of {seoChecks.total} optimization checks passed.
              </p>
              <button
                type="button"
                onClick={() => setStudioTab('seo')}
                className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Open SEO &amp; SERP Panel →
              </button>
            </div>

            {/* Cover Photo Card (Upload + URL) */}
            <div className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3.5 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-headline font-extrabold text-sm text-slate-900 dark:text-white">Featured Cover</h3>
                {form.featuredImage && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, featuredImage: '' }))}
                    className="text-[10px] font-bold text-red-500 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={coverFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => coverFileInputRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-brandBlue/8 hover:bg-brandBlue/15 dark:bg-brandBlue/20 text-brandBlue dark:text-brandSky border border-brandBlue/20 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingCover ? 'Uploading...' : 'Upload Photo'}
                </button>
              </div>

              <div>
                <label className={labelCls}>Or Paste Image Path / URL</label>
                <input
                  name="featuredImage"
                  value={form.featuredImage}
                  onChange={handleChange}
                  placeholder="/images/medical-services/... or https://..."
                  className={inputCls}
                />
              </div>

              {form.featuredImage && (
                <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <img src={form.featuredImage} alt="Featured Cover" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            {/* Publishing Metadata */}
            <div className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="font-headline font-extrabold text-sm text-slate-900 dark:text-white">Publication</h3>

              <div>
                <label className={labelCls}>Status</label>
                <select name="status" value={form.status} onChange={handleChange} className={inputCls}>
                  <option value="draft">Draft (Hidden from public)</option>
                  <option value="published">Published (Live on /blog)</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Category</label>
                {showCustomCategoryInput ? (
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      placeholder="New category..."
                      className={`${inputCls} flex-1`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const fmt = customCategory.trim();
                        if (fmt) {
                          setCategoriesList((prev) => Array.from(new Set([...prev, fmt])));
                          setForm((prev) => ({ ...prev, category: fmt }));
                          setCustomCategory('');
                          setShowCustomCategoryInput(false);
                        }
                      }}
                      className="px-3 py-2 bg-brandBlue text-white rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCustomCategoryInput(false)}
                      className="px-2.5 py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <select name="category" value={form.category} onChange={handleChange} className={inputCls}>
                      {categoriesList.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowCustomCategoryInput(true)}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-brandSky hover:underline cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add custom category
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-headline font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Date
                    </label>
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, publishedDate: formatTodayLabel() }))}
                      className="text-[10px] font-bold text-brandSky hover:underline cursor-pointer"
                    >
                      Today
                    </button>
                  </div>
                  <input
                    name="publishedDate"
                    value={form.publishedDate}
                    onChange={handleChange}
                    placeholder="December 15, 2026"
                    className={inputCls}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-headline font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Read Time
                    </label>
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, readingTime: contentStats.suggestedReadingTime }))}
                      className="text-[10px] font-bold text-brandSky hover:underline cursor-pointer"
                    >
                      Auto
                    </button>
                  </div>
                  <input
                    name="readingTime"
                    value={form.readingTime}
                    onChange={handleChange}
                    placeholder="5 min read"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            {/* Clinical Author & Reviewer */}
            <div className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3.5 shadow-sm">
              <h3 className="font-headline font-extrabold text-sm text-slate-900 dark:text-white">Author &amp; E-E-A-T</h3>
              <div>
                <label className={labelCls}>Select Doctor Author</label>
                <select value={form.author?.name || ''} onChange={handleAuthorSelect} className={inputCls}>
                  <option value="">Choose specialist doctor...</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              {form.author?.name && (
                <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200/70 dark:border-slate-800 flex items-center gap-3">
                  {form.author.image && (
                    <img
                      src={form.author.image}
                      alt={form.author.name}
                      className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{form.author.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{form.author.qualification || form.author.specialization}</p>
                  </div>
                </div>
              )}
              <div>
                <label className={labelCls}>Clinically Reviewed By</label>
                <input
                  name="reviewedBy"
                  value={form.reviewedBy || ''}
                  onChange={handleChange}
                  placeholder="Jerush Clinical Board"
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SANITY-STYLE SEO & GOOGLE SERP PREVIEW */}
      {studioTab === 'seo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-5">
            {/* Live SERP Preview */}
            <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline font-extrabold text-sm text-slate-900 dark:text-white">
                    Live Google Search Snippet Preview
                  </h2>
                  <p className="text-[11px] text-slate-400">Preview how patients see your article on Google</p>
                </div>
                <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setSerpDevice('desktop')}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      serpDevice === 'desktop' ? 'bg-white dark:bg-slate-800 text-brandBlue shadow-xs' : 'text-slate-400'
                    }`}
                    title="Desktop SERP"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSerpDevice('mobile')}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      serpDevice === 'mobile' ? 'bg-white dark:bg-slate-800 text-brandBlue shadow-xs' : 'text-slate-400'
                    }`}
                    title="Mobile SERP"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div
                className={`p-5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 transition-all ${
                  serpDevice === 'mobile' ? 'max-w-sm' : 'w-full'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[9px] font-black text-brandBlue">
                    J
                  </span>
                  <div className="text-[11px] leading-tight">
                    <div className="font-medium text-slate-800 dark:text-slate-200">Jerush Dentofacial &amp; Cosmetic Laser Centre</div>
                    <div className="text-slate-500 truncate max-w-[300px]">
                      https://www.jerushdentoface.com &rsaquo; blog &rsaquo; {previewSlug}
                    </div>
                  </div>
                </div>
                <div className="text-lg font-medium text-[#1a0dab] dark:text-sky-400 leading-snug line-clamp-2 mt-1">
                  {previewTitle}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-1 line-clamp-2">
                  {previewDesc}
                </p>
              </div>
            </div>

            {/* SEO Metadata Fields */}
            <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] font-headline font-bold text-slate-500 uppercase tracking-wider">
                    Meta SEO Title
                  </label>
                  <span
                    className={`text-[10px] font-bold ${
                      previewTitle.length >= 35 && previewTitle.length <= 65 ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {previewTitle.length} / 65 chars
                  </span>
                </div>
                <input
                  name="seoTitle"
                  value={form.seoTitle || ''}
                  onChange={handleChange}
                  placeholder="e.g. Brazilian Laser Hair Removal India | Safety, Cost & Results | Jerush"
                  className={inputCls}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] font-headline font-bold text-slate-500 uppercase tracking-wider">
                    Meta Description
                  </label>
                  <span
                    className={`text-[10px] font-bold ${
                      previewDesc.length >= 110 && previewDesc.length <= 160 ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {previewDesc.length} / 160 chars
                  </span>
                </div>
                <textarea
                  name="seoDescription"
                  value={form.seoDescription || ''}
                  onChange={handleChange}
                  placeholder="Summarize the procedure safety, Centres (Thuckalay, Chennai, Trichy, UAE), and booking call-to-action..."
                  rows={3}
                  className={`${inputCls} resize-y`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Focus Keyword</label>
                  <input
                    name="focusKeywords"
                    value={form.focusKeywords || ''}
                    onChange={handleChange}
                    placeholder="e.g. brazilian laser hair removal india"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Secondary Keywords (comma-separated)</label>
                  <input
                    name="secondaryKeywords"
                    value={form.secondaryKeywords || ''}
                    onChange={handleChange}
                    placeholder="e.g. bikini diode laser, painless laser Chennai"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Canonical URL (Optional override)</label>
                <input
                  name="canonicalUrl"
                  value={form.canonicalUrl || ''}
                  onChange={handleChange}
                  placeholder={`https://www.jerushdentoface.com/blog/${previewSlug}`}
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>
          </div>

          {/* Real-Time Sanity-Style SEO Audit Checklist */}
          <div className="lg:col-span-5">
            <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-headline font-extrabold text-sm text-slate-900 dark:text-white">
                    SEO Quality Checklist
                  </h3>
                  <p className="text-[11px] text-slate-400">Live grading before you publish</p>
                </div>
                <div className="px-3 py-1 rounded-full bg-brandBlue/10 text-brandBlue dark:bg-brandBlue/20 dark:text-brandSky font-headline font-black text-sm">
                  {seoChecks.score}%
                </div>
              </div>

              <div className="space-y-3">
                {seoChecks.checks.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border flex items-start gap-3 ${
                      item.ok
                        ? 'bg-emerald-50/50 border-emerald-200/70 dark:bg-emerald-950/20 dark:border-emerald-900/40'
                        : 'bg-amber-50/50 border-amber-200/70 dark:bg-amber-950/20 dark:border-amber-900/40'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        item.ok ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                      }`}
                    >
                      {item.ok ? <Check className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{item.label}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.hint}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FULL EDITORIAL PREVIEW */}
      {studioTab === 'preview' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm max-w-4xl mx-auto text-left">
          <div className="space-y-4 border-b border-slate-100 pb-6 mb-8">
            <span className="inline-block px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-brandBlue text-[11px] font-bold uppercase tracking-wider">
              {form.category || 'Clinical Guide'}
            </span>
            <h1 className="font-headline font-black text-2xl sm:text-4xl text-slate-900 leading-[1.4]" style={{ lineHeight: 1.4 }}>
              {form.title || 'Untitled Clinical Article'}
            </h1>
            {form.excerpt && <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{form.excerpt}</p>}
            {form.featuredImage && (
              <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 mt-4">
                <img src={form.featuredImage} alt={form.title} className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div
            className="blog-content-area text-slate-700"
            dangerouslySetInnerHTML={{ __html: form.content || '<p>Start writing in the Content tab to preview formatting...</p>' }}
          />
        </div>
      )}

      {/* Image Modal Dialog */}
      {imageModalOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline font-extrabold text-sm text-slate-900 dark:text-white">
                {replacingImgRef.current ? 'Replace Block Photo' : 'Insert Image Block'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  replacingImgRef.current = null;
                  setImageModalOpen(false);
                }}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setImageTab('upload')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  imageTab === 'upload' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' : 'text-slate-400'
                }`}
              >
                Upload &amp; Optimize
              </button>
              <button
                type="button"
                onClick={() => setImageTab('url')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  imageTab === 'url' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' : 'text-slate-400'
                }`}
              >
                Image Path / URL
              </button>
            </div>

            <div>
              <label className={labelCls}>Image Alt Text (For Google Images SEO)</label>
              <input
                type="text"
                value={imageAltDraft}
                onChange={(e) => setImageAltDraft(e.target.value)}
                placeholder="e.g. Diode laser hair reduction treatment room at Jerush"
                className={inputCls}
              />
            </div>

            {imageTab === 'url' ? (
              <div>
                <label className={labelCls}>Image Link / Local Path</label>
                <input
                  type="text"
                  value={imageUrlDraft}
                  onChange={(e) => setImageUrlDraft(e.target.value)}
                  placeholder="/images/... or https://..."
                  className={inputCls}
                />
              </div>
            ) : (
              <div>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-6 cursor-pointer hover:border-brandSky transition-colors">
                  <Upload className="w-7 h-7 text-brandSky mb-2" />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {uploadingBodyImg ? 'Compressing & uploading...' : 'Choose image from computer'}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1">Automatically optimized &amp; saved to /uploads/blogs/</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingBodyImg}
                    onChange={handleLocalImageSelect}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {!replacingImgRef.current && (
              <div>
                <label className={labelCls}>Block Layout</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'full', label: 'Centered' },
                    { id: 'left', label: 'Img Left' },
                    { id: 'right', label: 'Img Right' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedLayout(opt.id)}
                      className={`px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider border cursor-pointer ${
                        selectedLayout === opt.id
                          ? 'border-brandSky bg-brandSky/10 text-brandBlue dark:text-brandSky'
                          : 'border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  replacingImgRef.current = null;
                  setImageModalOpen(false);
                }}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              {imageTab === 'url' && (
                <button
                  type="button"
                  disabled={!imageUrlDraft.trim()}
                  onClick={handleImageUrlInsert}
                  className="px-4 py-2 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl text-xs font-bold cursor-pointer disabled:opacity-40"
                >
                  {replacingImgRef.current ? 'Update Photo' : 'Insert Image'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Link Modal Dialog */}
      {linkModalOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-brandBlue/10 flex items-center justify-center text-brandBlue dark:text-brandSky">
                  <LinkIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-headline font-extrabold text-sm text-slate-900 dark:text-white">
                    {editingLinkNodeRef.current ? 'Edit Internal / External Link' : 'Insert Link'}
                  </h3>
                  <p className="text-[10px] text-slate-400">Pick a Jerush treatment page below or paste a custom URL</p>
                </div>
              </div>
              <button type="button" onClick={() => setLinkModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className={labelCls}>Anchor Text</label>
              <input
                type="text"
                value={linkFormData.text}
                onChange={(e) => setLinkFormData((prev) => ({ ...prev, text: e.target.value }))}
                placeholder="e.g. diode laser hair reduction"
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Destination Path / URL</label>
              <input
                type="text"
                value={linkFormData.url}
                onChange={(e) => setLinkFormData((prev) => ({ ...prev, url: e.target.value }))}
                placeholder="/treatments/full-body-laser-hair-reduction"
                className={`${inputCls} font-mono`}
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelCls}>Quick Canonical Interlinks (Recommended for SEO)</label>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200/70 dark:border-slate-800">
                {WEBSITE_INTERLINKS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() =>
                      setLinkFormData((prev) => ({
                        ...prev,
                        url: item.url,
                        text: prev.text || item.label
                      }))
                    }
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer transition-all ${
                      linkFormData.url === item.url
                        ? 'bg-brandBlue text-white border-brandBlue'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brandSky'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={linkFormData.openInNewTab}
                onChange={(e) => setLinkFormData((prev) => ({ ...prev, openInNewTab: e.target.checked }))}
                className="rounded border-slate-300 text-brandBlue w-4 h-4"
              />
              Open link in new tab
            </label>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              {editingLinkNodeRef.current ? (
                <button
                  type="button"
                  onClick={() => handleUnlink(editingLinkNodeRef.current)}
                  className="inline-flex items-center gap-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold cursor-pointer"
                >
                  <Unlink className="w-3.5 h-3.5" /> Remove Link
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLinkModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!linkFormData.url.trim()}
                  onClick={handleSaveLink}
                  className="px-4 py-2 bg-gradient-to-r from-brandBlue to-brandSky text-white rounded-xl text-xs font-bold cursor-pointer disabled:opacity-40"
                >
                  {editingLinkNodeRef.current ? 'Update Link' : 'Insert Link'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
