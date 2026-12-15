import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Briefcase,
  CheckCircle2,
  Database,
  FileText,
  FolderTree,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Package,
  Plus,
  Settings,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { db } from '../lib/firebase';
import { useCms } from '../lib/cmsStore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_JOBS,
  DEFAULT_MEDIA,
  DEFAULT_NEWS,
  DEFAULT_PAGES,
  DEFAULT_PRODUCTS,
  DEFAULT_SEO,
  DEFAULT_SETTINGS,
} from '../lib/seedData';
import {
  EMAIL_PATTERN,
  SLUG_PATTERN,
  type CareerApplication,
  type Enquiry,
  type JobListing,
  type LanguageCode,
  type MediaAsset,
  type ModelSpecimenType,
  type NewsItem,
  type PageContent,
  type PartnerRecord,
  type Product,
  type ProductCategory,
  type SeoConfig,
  type UserRoleRecord,
  type UserRoleType,
  type WebsiteSettings,
} from '../lib/types';
import { SeoHead } from '../components/ui/SeoHead';

type AdminTab =
  | 'overview'
  | 'pages'
  | 'products'
  | 'categories'
  | 'media'
  | 'news'
  | 'enquiries'
  | 'partners'
  | 'careers'
  | 'seo'
  | 'roles'
  | 'settings';

function toSafeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'item';
}

export const AdminPage: React.FC = () => {
  const {
    authReady,
    user,
    userRole,
    signInWithGoogle,
    signOutAdmin,
    refreshPublicData,
  } = useCms();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [busy, setBusy] = useState<boolean>(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Admin full collections state
  const [adminPages, setAdminPages] = useState<PageContent[]>([]);
  const [adminCategories, setAdminCategories] = useState<ProductCategory[]>([]);
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [adminMedia, setAdminMedia] = useState<MediaAsset[]>([]);
  const [adminNews, setAdminNews] = useState<NewsItem[]>([]);
  const [adminEnquiries, setAdminEnquiries] = useState<Enquiry[]>([]);
  const [adminPartners, setAdminPartners] = useState<PartnerRecord[]>([]);
  const [adminJobs, setAdminJobs] = useState<JobListing[]>([]);
  const [adminApps, setAdminApps] = useState<CareerApplication[]>([]);
  const [adminSeo, setAdminSeo] = useState<SeoConfig[]>([]);
  const [adminRoles, setAdminRoles] = useState<UserRoleRecord[]>([]);
  const [adminSettings, setAdminSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);

  const isSuperAdmin = userRole === 'super_admin';
  const canEditContent = userRole === 'super_admin' || userRole === 'editor';

  const showSuccess = (text: string) => setNotice({ type: 'success', text });
  const showError = (err: unknown) => {
    const msg = err instanceof Error ? err.message : 'Operation failed.';
    setNotice({ type: 'error', text: msg });
  };

  const loadAdminWorkspace = useCallback(async () => {
    if (!user || !userRole) return;
    setBusy(true);
    try {
      const [
        pSnap,
        cSnap,
        prSnap,
        mSnap,
        nSnap,
        eSnap,
        paSnap,
        jSnap,
        aSnap,
        seoSnap,
        setSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'pages'), limit(50))),
        getDocs(query(collection(db, 'categories'), limit(50))),
        getDocs(query(collection(db, 'products'), limit(50))),
        getDocs(query(collection(db, 'media'), limit(50))),
        getDocs(query(collection(db, 'news'), limit(50))),
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'partners'), limit(50))),
        getDocs(query(collection(db, 'jobs'), limit(50))),
        getDocs(query(collection(db, 'applications'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'seo'), limit(50))),
        getDocs(query(collection(db, 'settings'), limit(5))),
      ]);

      setAdminPages(pSnap.docs.map((d) => ({ ...(d.data() as PageContent), id: d.id })));
      setAdminCategories(cSnap.docs.map((d) => ({ ...(d.data() as ProductCategory), id: d.id })));
      setAdminProducts(prSnap.docs.map((d) => ({ ...(d.data() as Product), id: d.id })));
      setAdminMedia(mSnap.docs.map((d) => ({ ...(d.data() as MediaAsset), id: d.id })));
      setAdminNews(nSnap.docs.map((d) => ({ ...(d.data() as NewsItem), id: d.id })));
      setAdminEnquiries(eSnap.docs.map((d) => ({ ...(d.data() as Enquiry), id: d.id })));
      setAdminPartners(paSnap.docs.map((d) => ({ ...(d.data() as PartnerRecord), id: d.id })));
      setAdminJobs(jSnap.docs.map((d) => ({ ...(d.data() as JobListing), id: d.id })));
      setAdminApps(aSnap.docs.map((d) => ({ ...(d.data() as CareerApplication), id: d.id })));
      setAdminSeo(seoSnap.docs.map((d) => ({ ...(d.data() as SeoConfig), id: d.id })));
      if (!setSnap.empty) {
        setAdminSettings({ ...(setSnap.docs[0].data() as WebsiteSettings), id: setSnap.docs[0].id });
      }

      if (isSuperAdmin) {
        const rolesSnap = await getDocs(query(collection(db, 'roles'), limit(50)));
        setAdminRoles(rolesSnap.docs.map((d) => ({ ...(d.data() as UserRoleRecord), id: d.id })));
      }
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }, [user, userRole, isSuperAdmin]);

  useEffect(() => {
    if (authReady && user && userRole) {
      void loadAdminWorkspace();
    }
  }, [authReady, user, userRole, loadAdminWorkspace]);

  // One-click baseline seeding (explicit admin action only)
  const handleSeedBaseline = async () => {
    if (!canEditContent) return;
    setBusy(true);
    setNotice(null);
    try {
      for (const page of DEFAULT_PAGES) {
        await setDoc(doc(db, 'pages', page.id), {
          slug: page.slug,
          title: page.title,
          subtitle: page.subtitle,
          heroDescription: page.heroDescription,
          bodyText: page.bodyText,
          highlights: page.highlights,
          updatedBy: user?.email || 'admin',
          updatedAt: serverTimestamp(),
        });
      }
      for (const cat of DEFAULT_CATEGORIES) {
        await setDoc(doc(db, 'categories', cat.id), {
          slug: cat.slug,
          name: cat.name,
          description: cat.description,
          sortOrder: cat.sortOrder,
          imageUrl: cat.imageUrl,
          updatedAt: serverTimestamp(),
        });
      }
      for (const prod of DEFAULT_PRODUCTS) {
        await setDoc(doc(db, 'products', prod.id), {
          slug: prod.slug,
          name: prod.name,
          categoryId: prod.categoryId,
          categoryName: prod.categoryName,
          shortDescription: prod.shortDescription,
          fullDescription: prod.fullDescription,
          originNote: prod.originNote,
          packagingOptions: prod.packagingOptions,
          shelfLife: prod.shelfLife,
          hsCodeNote: prod.hsCodeNote,
          modelType: prod.modelType,
          accentColor: prod.accentColor,
          imageUrl: prod.imageUrl,
          featured: prod.featured,
          status: prod.status,
          updatedAt: serverTimestamp(),
        });
      }
      for (const m of DEFAULT_MEDIA) {
        await setDoc(doc(db, 'media', m.id), {
          title: m.title,
          mediaType: m.mediaType,
          url: m.url,
          altText: m.altText,
          category: m.category,
          createdBy: user?.email || 'admin',
          createdAt: serverTimestamp(),
        });
      }
      for (const n of DEFAULT_NEWS) {
        await setDoc(doc(db, 'news', n.id), {
          slug: n.slug,
          title: n.title,
          kind: n.kind,
          excerpt: n.excerpt,
          content: n.content,
          publishedDate: n.publishedDate,
          imageUrl: n.imageUrl,
          status: n.status,
          updatedAt: serverTimestamp(),
        });
      }
      for (const j of DEFAULT_JOBS) {
        await setDoc(doc(db, 'jobs', j.id), {
          title: j.title,
          department: j.department,
          locationNote: j.locationNote,
          employmentType: j.employmentType,
          summary: j.summary,
          requirements: j.requirements,
          status: j.status,
          updatedAt: serverTimestamp(),
        });
      }
      for (const s of DEFAULT_SEO) {
        await setDoc(doc(db, 'seo', s.id), {
          route: s.route,
          title: s.title,
          description: s.description,
          keywords: s.keywords,
          ogTitle: s.ogTitle,
          ogDescription: s.ogDescription,
          updatedAt: serverTimestamp(),
        });
      }
      if (isSuperAdmin) {
        await setDoc(doc(db, 'settings', 'global'), {
          siteName: DEFAULT_SETTINGS.siteName,
          tagline: DEFAULT_SETTINGS.tagline,
          whatsappNumber: DEFAULT_SETTINGS.whatsappNumber,
          contactEmail: DEFAULT_SETTINGS.contactEmail,
          exportEmail: DEFAULT_SETTINGS.exportEmail,
          headquartersNote: DEFAULT_SETTINGS.headquartersNote,
          defaultLanguage: DEFAULT_SETTINGS.defaultLanguage,
          enable3DHero: DEFAULT_SETTINGS.enable3DHero,
          updatedAt: serverTimestamp(),
        });
      }

      await loadAdminWorkspace();
      await refreshPublicData();
      showSuccess('Baseline CMS collections initialized in Firestore.');
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  // --- Form states for CRUD subpanels ---
  const [pageForm, setPageForm] = useState({
    slug: 'home',
    title: '',
    subtitle: '',
    heroDescription: '',
    bodyText: '',
    highlightsCsv: '',
  });
  const [catForm, setCatForm] = useState({
    id: '',
    name: '',
    description: '',
    sortOrder: 1,
    imageUrl: '/src/assets/images/samati_fresh_produce_1797322147408.jpg',
  });
  const [prodForm, setProdForm] = useState({
    id: '',
    name: '',
    categoryId: 'fresh-fruits',
    shortDescription: '',
    fullDescription: '',
    originNote: '[Editable Origin Region]',
    packagingCsv: '4 kg Carton, 9 kg Crate',
    shelfLife: '[Verify per variety]',
    hsCodeNote: '[HS Code Pending]',
    modelType: 'orchard_crate' as ModelSpecimenType,
    accentColor: '#0F6845',
    imageUrl: '/src/assets/images/samati_fresh_produce_1797322147408.jpg',
    featured: true,
    status: 'published' as 'published' | 'draft',
  });
  const [mediaForm, setMediaForm] = useState({
    title: '',
    mediaType: 'image' as 'image' | 'video',
    url: '',
    altText: '',
    category: 'General',
  });
  const [newsForm, setNewsForm] = useState({
    id: '',
    title: '',
    kind: 'news' as 'news' | 'press' | 'event',
    excerpt: '',
    content: '',
    publishedDate: '',
    imageUrl: '/src/assets/images/samati_hero_farmland_1797322146223.jpg',
    status: 'published' as 'published' | 'draft',
  });
  const [partnerForm, setPartnerForm] = useState({
    organizationName: '',
    partnerType: 'buyer' as PartnerRecord['partnerType'],
    regionNote: '',
    contactName: '',
    contactEmail: '',
    status: 'active' as PartnerRecord['status'],
    notes: '',
  });
  const [jobForm, setJobForm] = useState({
    title: '',
    department: '',
    locationNote: '',
    employmentType: 'Full-Time' as JobListing['employmentType'],
    summary: '',
    requirementsCsv: '',
    status: 'published' as 'published' | 'closed',
  });
  const [seoForm, setSeoForm] = useState({
    route: '/',
    title: '',
    description: '',
    keywords: '',
    ogTitle: '',
    ogDescription: '',
  });
  const [roleForm, setRoleForm] = useState({
    uid: '',
    email: '',
    displayName: '',
    role: 'editor' as UserRoleType,
    active: true,
  });

  // Handlers
  const savePage = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = toSafeSlug(pageForm.slug);
    if (!SLUG_PATTERN.test(slug) || pageForm.title.trim().length < 2) {
      showError(new Error('Valid slug and title (min 2 chars) required.'));
      return;
    }
    setBusy(true);
    try {
      await setDoc(doc(db, 'pages', slug), {
        slug,
        title: pageForm.title.trim(),
        subtitle: pageForm.subtitle.trim(),
        heroDescription: pageForm.heroDescription.trim(),
        bodyText: pageForm.bodyText.trim(),
        highlights: pageForm.highlightsCsv
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 10),
        updatedBy: user?.email || 'admin',
        updatedAt: serverTimestamp(),
      });
      await loadAdminWorkspace();
      await refreshPublicData();
      showSuccess(`Saved page "${slug}".`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = toSafeSlug(catForm.id || catForm.name);
    if (catForm.name.trim().length < 2) {
      showError(new Error('Category name must be at least 2 characters.'));
      return;
    }
    setBusy(true);
    try {
      await setDoc(doc(db, 'categories', slug), {
        slug,
        name: catForm.name.trim(),
        description: catForm.description.trim(),
        sortOrder: Number(catForm.sortOrder) || 1,
        imageUrl: catForm.imageUrl.trim(),
        updatedAt: serverTimestamp(),
      });
      setCatForm({ id: '', name: '', description: '', sortOrder: 1, imageUrl: '/src/assets/images/samati_fresh_produce_1797322147408.jpg' });
      await loadAdminWorkspace();
      await refreshPublicData();
      showSuccess(`Saved category "${slug}".`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = toSafeSlug(prodForm.id || prodForm.name);
    if (prodForm.name.trim().length < 2) {
      showError(new Error('Product name must be at least 2 characters.'));
      return;
    }
    const cat = adminCategories.find((c) => c.id === prodForm.categoryId) ||
      DEFAULT_CATEGORIES.find((c) => c.id === prodForm.categoryId);
    setBusy(true);
    try {
      await setDoc(doc(db, 'products', slug), {
        slug,
        name: prodForm.name.trim(),
        categoryId: prodForm.categoryId,
        categoryName: cat?.name || prodForm.categoryId,
        shortDescription: prodForm.shortDescription.trim(),
        fullDescription: prodForm.fullDescription.trim(),
        originNote: prodForm.originNote.trim(),
        packagingOptions: prodForm.packagingCsv
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 12),
        shelfLife: prodForm.shelfLife.trim(),
        hsCodeNote: prodForm.hsCodeNote.trim(),
        modelType: prodForm.modelType,
        accentColor: prodForm.accentColor,
        imageUrl: prodForm.imageUrl.trim(),
        featured: prodForm.featured,
        status: prodForm.status,
        updatedAt: serverTimestamp(),
      });
      setProdForm((p) => ({ ...p, id: '', name: '', shortDescription: '', fullDescription: '' }));
      await loadAdminWorkspace();
      await refreshPublicData();
      showSuccess(`Saved product "${slug}".`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const saveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mediaForm.title.trim().length < 2 || mediaForm.url.trim().length < 4) {
      showError(new Error('Title and valid relative or HTTPS URL required.'));
      return;
    }
    const id = `media-${Date.now()}`;
    setBusy(true);
    try {
      await setDoc(doc(db, 'media', id), {
        title: mediaForm.title.trim(),
        mediaType: mediaForm.mediaType,
        url: mediaForm.url.trim(),
        altText: mediaForm.altText.trim(),
        category: mediaForm.category.trim() || 'General',
        createdBy: user?.email || 'admin',
        createdAt: serverTimestamp(),
      });
      setMediaForm({ title: '', mediaType: 'image', url: '', altText: '', category: 'General' });
      await loadAdminWorkspace();
      await refreshPublicData();
      showSuccess('Media asset added.');
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const saveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = toSafeSlug(newsForm.id || newsForm.title);
    if (newsForm.title.trim().length < 2) {
      showError(new Error('News title required.'));
      return;
    }
    setBusy(true);
    try {
      await setDoc(doc(db, 'news', slug), {
        slug,
        title: newsForm.title.trim(),
        kind: newsForm.kind,
        excerpt: newsForm.excerpt.trim(),
        content: newsForm.content.trim(),
        publishedDate: newsForm.publishedDate.trim() || new Date().toISOString().slice(0, 10),
        imageUrl: newsForm.imageUrl.trim(),
        status: newsForm.status,
        updatedAt: serverTimestamp(),
      });
      setNewsForm({
        id: '',
        title: '',
        kind: 'news',
        excerpt: '',
        content: '',
        publishedDate: '',
        imageUrl: '/src/assets/images/samati_hero_farmland_1797322146223.jpg',
        status: 'published',
      });
      await loadAdminWorkspace();
      await refreshPublicData();
      showSuccess(`Saved news item "${slug}".`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const savePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (partnerForm.organizationName.trim().length < 2) {
      showError(new Error('Organization name required.'));
      return;
    }
    const id = `partner-${Date.now()}`;
    setBusy(true);
    try {
      await setDoc(doc(db, 'partners', id), {
        organizationName: partnerForm.organizationName.trim(),
        partnerType: partnerForm.partnerType,
        regionNote: partnerForm.regionNote.trim(),
        contactName: partnerForm.contactName.trim(),
        contactEmail: partnerForm.contactEmail.trim(),
        status: partnerForm.status,
        notes: partnerForm.notes.trim(),
        updatedAt: serverTimestamp(),
      });
      setPartnerForm({
        organizationName: '',
        partnerType: 'buyer',
        regionNote: '',
        contactName: '',
        contactEmail: '',
        status: 'active',
        notes: '',
      });
      await loadAdminWorkspace();
      showSuccess('Partner record saved.');
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const saveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (jobForm.title.trim().length < 2) {
      showError(new Error('Job title required.'));
      return;
    }
    const id = toSafeSlug(jobForm.title) + '-' + Date.now().toString().slice(-4);
    setBusy(true);
    try {
      await setDoc(doc(db, 'jobs', id), {
        title: jobForm.title.trim(),
        department: jobForm.department.trim(),
        locationNote: jobForm.locationNote.trim(),
        employmentType: jobForm.employmentType,
        summary: jobForm.summary.trim(),
        requirements: jobForm.requirementsCsv
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 15),
        status: jobForm.status,
        updatedAt: serverTimestamp(),
      });
      setJobForm({
        title: '',
        department: '',
        locationNote: '',
        employmentType: 'Full-Time',
        summary: '',
        requirementsCsv: '',
        status: 'published',
      });
      await loadAdminWorkspace();
      await refreshPublicData();
      showSuccess('Job listing published.');
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const saveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = 'seo-' + toSafeSlug(seoForm.route === '/' ? 'home' : seoForm.route);
    setBusy(true);
    try {
      await setDoc(doc(db, 'seo', id), {
        route: seoForm.route.trim(),
        title: seoForm.title.trim(),
        description: seoForm.description.trim(),
        keywords: seoForm.keywords.trim(),
        ogTitle: seoForm.ogTitle.trim(),
        ogDescription: seoForm.ogDescription.trim(),
        updatedAt: serverTimestamp(),
      });
      await loadAdminWorkspace();
      await refreshPublicData();
      showSuccess(`Saved SEO metadata for ${seoForm.route}.`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const saveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = roleForm.uid.trim();
    if (!uid || !EMAIL_PATTERN.test(roleForm.email.trim())) {
      showError(new Error('Valid Firebase UID and email are required.'));
      return;
    }
    setBusy(true);
    try {
      await setDoc(doc(db, 'roles', uid), {
        uid,
        email: roleForm.email.trim(),
        displayName: roleForm.displayName.trim(),
        role: roleForm.role,
        active: roleForm.active,
        updatedAt: serverTimestamp(),
      });
      setRoleForm({ uid: '', email: '', displayName: '', role: 'editor', active: true });
      await loadAdminWorkspace();
      showSuccess(`Assigned ${roleForm.role} role to ${uid}.`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await setDoc(doc(db, 'settings', 'global'), {
        siteName: adminSettings.siteName.trim(),
        tagline: adminSettings.tagline.trim(),
        whatsappNumber: adminSettings.whatsappNumber.trim(),
        contactEmail: adminSettings.contactEmail.trim(),
        exportEmail: adminSettings.exportEmail.trim(),
        headquartersNote: adminSettings.headquartersNote.trim(),
        defaultLanguage: adminSettings.defaultLanguage,
        enable3DHero: adminSettings.enable3DHero,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
      showSuccess('Global website settings saved to Firestore.');
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const updateEnquiryStatus = async (id: string, status: Enquiry['status']) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'enquiries', id), { status });
      await loadAdminWorkspace();
      showSuccess(`Enquiry marked as ${status}.`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const updateAppStatus = async (id: string, status: CareerApplication['status']) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'applications', id), { status });
      await loadAdminWorkspace();
      showSuccess(`Application marked as ${status}.`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (collectionName: string, id: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, collectionName, id));
      await loadAdminWorkspace();
      await refreshPublicData();
      showSuccess(`Deleted ${id} from ${collectionName}.`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  // --- Auth Gate Views ---
  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <p className="text-sm font-medium text-[#365245]">Verifying authentication session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-6 bg-[#F5F9F6]">
        <SeoHead
          route="/admin"
          defaultTitle="Admin CMS Sign In | SAMATI AGRO GROUP"
          defaultDescription="Protected administrative portal for Samati Agro Group."
        />
        <div className="max-w-md w-full rounded-2xl bg-white border border-[#0B462E]/15 p-8 shadow-sm space-y-5 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#062C1E] text-[#E0BE70] flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="font-editorial text-3xl font-bold text-[#073B26]">
            Samati Agro Group CMS
          </h1>
          <p className="text-sm text-[#4A6357] leading-relaxed">
            Sign in with an authorized Google account to manage corporate pages, products,
            media assets, enquiries, career applications, and global settings.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full rounded-lg bg-[#0B462E] hover:bg-[#073221] text-white font-semibold text-sm py-3 transition-colors cursor-pointer"
          >
            Sign In With Google
          </button>
          <Link to="/" className="block text-xs font-medium text-[#0B5D3B] hover:underline">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    );
  }

  if (!userRole) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-6 bg-[#F5F9F6]">
        <div className="max-w-lg w-full rounded-2xl bg-white border border-[#0B462E]/15 p-8 space-y-4 shadow-sm">
          <h1 className="font-editorial text-3xl font-bold text-[#073B26]">
            Role Authorization Required
          </h1>
          <p className="text-sm text-[#4A6357]">
            Your account (<strong>{user.email}</strong>) is signed in, but no active CMS role has
            been assigned yet. Share your UID below with the Super Administrator to grant access:
          </p>
          <div className="rounded-lg bg-[#F4F8F5] border border-[#0B462E]/15 p-3 font-mono text-xs text-[#073B26] break-all">
            UID: {user.uid}
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-4 py-2.5 cursor-pointer"
            >
              Sign Out
            </button>
            <Link to="/" className="text-xs font-semibold text-[#0B5D3B] hover:underline">
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; restricted?: 'super_admin' }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'pages', label: 'Pages', icon: FileText },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'news', label: 'News & Events', icon: Newspaper },
    { id: 'enquiries', label: 'Enquiry Inbox', icon: Inbox },
    { id: 'partners', label: 'Partners', icon: Users },
    { id: 'careers', label: 'Careers & Apps', icon: Briefcase },
    { id: 'seo', label: 'SEO Settings', icon: Globe },
    { id: 'roles', label: 'User Roles', icon: Shield, restricted: 'super_admin' },
    { id: 'settings', label: 'Site Settings', icon: Settings, restricted: 'super_admin' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F8F5]">
      <SeoHead
        route="/admin"
        defaultTitle="Admin CMS | SAMATI AGRO GROUP"
        defaultDescription="Samati Agro Group Content Management System."
      />

      {/* Admin Top Bar */}
      <div className="bg-[#062C1E] text-white border-b border-[#C59B43]/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#E0BE70] uppercase tracking-wider">
              SAMATI AGRO GROUP · Admin CMS
            </p>
            <p className="text-xs text-[#CBE0D5]">
              Signed in as {user.email} · Role: <strong className="text-white">{userRole}</strong>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="rounded-lg border border-white/20 px-3.5 py-2 text-xs font-semibold hover:bg-white/10 transition-colors"
            >
              View Live Site
            </Link>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C59B43] text-[#062C1E] px-3.5 py-2 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 rounded-2xl bg-white border border-[#0B462E]/12 p-3 space-y-1">
          {tabs
            .filter((t) => !t.restricted || isSuperAdmin)
            .map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#0B462E] text-white'
                      : 'text-[#213F31] hover:bg-[#F1F7F3]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {notice && (
            <div
              role="status"
              className={`rounded-xl px-4 py-3 text-xs font-medium flex items-center gap-2 border ${
                notice.type === 'success'
                  ? 'bg-[#E9F7EF] border-[#0F6845]/30 text-[#073B26]'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {notice.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{notice.text}</span>
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-editorial text-3xl font-bold text-[#073B26]">
                    CMS Dashboard Overview
                  </h1>
                  <p className="text-sm text-[#4A6357] mt-1">
                    Connected directly to Firestore persistent database storage.
                  </p>
                </div>
                {canEditContent && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSeedBaseline()}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0B462E] hover:bg-[#073221] text-white text-xs font-semibold px-4 py-2.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <Database className="w-4 h-4 text-[#E0BE70]" />
                    <span>Initialize Baseline CMS Content</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Products in DB', val: adminProducts.length },
                  { label: 'Categories in DB', val: adminCategories.length },
                  { label: 'Inbound Enquiries', val: adminEnquiries.length },
                  { label: 'Job Applications', val: adminApps.length },
                  { label: 'News & Events', val: adminNews.length },
                  { label: 'Media Assets', val: adminMedia.length },
                  { label: 'Partners', val: adminPartners.length },
                  { label: 'Open Jobs', val: adminJobs.length },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="rounded-xl bg-white border border-[#0B462E]/12 p-5"
                  >
                    <p className="text-xs text-[#557063]">{k.label}</p>
                    <p className="font-editorial text-3xl font-bold text-[#073B26] mt-1 tabular-nums">
                      {k.val}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PAGES EDITOR */}
          {activeTab === 'pages' && (
            <div className="space-y-6">
              <form onSubmit={savePage} className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#073B26]">Page Content Editor</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Page slug (e.g., home, about)"
                    value={pageForm.slug}
                    onChange={(e) => setPageForm({ ...pageForm, slug: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Page Title"
                    value={pageForm.title}
                    onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Subtitle"
                  value={pageForm.subtitle}
                  onChange={(e) => setPageForm({ ...pageForm, subtitle: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Hero description"
                  value={pageForm.heroDescription}
                  onChange={(e) => setPageForm({ ...pageForm, heroDescription: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <textarea
                  rows={4}
                  placeholder="Main body text"
                  value={pageForm.bodyText}
                  onChange={(e) => setPageForm({ ...pageForm, bodyText: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Highlights (comma-separated)"
                  value={pageForm.highlightsCsv}
                  onChange={(e) => setPageForm({ ...pageForm, highlightsCsv: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={!canEditContent || busy}
                  className="rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer disabled:opacity-50"
                >
                  Save Page Content
                </button>
              </form>

              <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-3">
                <h3 className="font-editorial text-xl font-bold text-[#073B26]">Saved Pages ({adminPages.length})</h3>
                {adminPages.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-4 py-2 border-b border-[#0B462E]/10 text-sm">
                    <div>
                      <span className="font-mono text-xs text-[#8B6A24] mr-2">/{p.slug}</span>
                      <span className="font-semibold text-[#073B26]">{p.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPageForm({
                          slug: p.slug,
                          title: p.title,
                          subtitle: p.subtitle,
                          heroDescription: p.heroDescription,
                          bodyText: p.bodyText,
                          highlightsCsv: p.highlights.join(', '),
                        })
                      }
                      className="text-xs font-semibold text-[#0B5D3B] hover:underline cursor-pointer"
                    >
                      Load into Editor
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <form onSubmit={saveProduct} className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#073B26]">Create / Update Product</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Product Name"
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <select
                    value={prodForm.categoryId}
                    onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  >
                    {(adminCategories.length ? adminCategories : DEFAULT_CATEGORIES).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <select
                    value={prodForm.modelType}
                    onChange={(e) => setProdForm({ ...prodForm, modelType: e.target.value as ModelSpecimenType })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  >
                    <option value="orchard_crate">3D: Orchard Crate</option>
                    <option value="grain_silo">3D: Grain Vessel</option>
                    <option value="botanical_pack">3D: Processed Pack</option>
                    <option value="citrus_harvest">3D: Harvest Tray</option>
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Short description"
                  value={prodForm.shortDescription}
                  onChange={(e) => setProdForm({ ...prodForm, shortDescription: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Full trade description"
                  value={prodForm.fullDescription}
                  onChange={(e) => setProdForm({ ...prodForm, fullDescription: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Origin Note"
                    value={prodForm.originNote}
                    onChange={(e) => setProdForm({ ...prodForm, originNote: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Shelf Life"
                    value={prodForm.shelfLife}
                    onChange={(e) => setProdForm({ ...prodForm, shelfLife: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="HS Code Reference"
                    value={prodForm.hsCodeNote}
                    onChange={(e) => setProdForm({ ...prodForm, hsCodeNote: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Packaging options (comma-separated)"
                    value={prodForm.packagingCsv}
                    onChange={(e) => setProdForm({ ...prodForm, packagingCsv: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Image path or https URL"
                    value={prodForm.imageUrl}
                    onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <select
                    value={prodForm.status}
                    onChange={(e) => setProdForm({ ...prodForm, status: e.target.value as 'published' | 'draft' })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={!canEditContent || busy}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save Product</span>
                </button>
              </form>

              <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-3">
                <h3 className="font-editorial text-xl font-bold text-[#073B26]">Products ({adminProducts.length})</h3>
                {adminProducts.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 border-b border-[#0B462E]/10 text-sm">
                    <div>
                      <span className="font-semibold text-[#073B26]">{p.name}</span>
                      <span className="text-xs text-[#557063] ml-2">
                        {p.categoryName} · {p.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setProdForm({
                            id: p.id,
                            name: p.name,
                            categoryId: p.categoryId,
                            shortDescription: p.shortDescription,
                            fullDescription: p.fullDescription,
                            originNote: p.originNote,
                            packagingCsv: p.packagingOptions.join(', '),
                            shelfLife: p.shelfLife,
                            hsCodeNote: p.hsCodeNote,
                            modelType: p.modelType,
                            accentColor: p.accentColor,
                            imageUrl: p.imageUrl,
                            featured: p.featured,
                            status: p.status,
                          })
                        }
                        className="text-xs font-semibold text-[#0B5D3B] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      {canEditContent && (
                        <button
                          type="button"
                          onClick={() => void handleDelete('products', p.id)}
                          className="text-xs text-red-700 hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <form onSubmit={saveCategory} className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#073B26]">Product Categories</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Category Name"
                    value={catForm.name}
                    onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    max={999}
                    placeholder="Sort Order"
                    value={catForm.sortOrder}
                    onChange={(e) => setCatForm({ ...catForm, sortOrder: Number(e.target.value) })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={catForm.imageUrl}
                    onChange={(e) => setCatForm({ ...catForm, imageUrl: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Description"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={!canEditContent || busy}
                  className="rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                >
                  Save Category
                </button>
              </form>

              <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-3">
                {adminCategories.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2 border-b border-[#0B462E]/10 text-sm">
                    <span>
                      <strong className="text-[#073B26]">{c.name}</strong>{' '}
                      <span className="text-xs text-[#557063]">({c.slug})</span>
                    </span>
                    {canEditContent && (
                      <button
                        type="button"
                        onClick={() => void handleDelete('categories', c.id)}
                        className="text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MEDIA LIBRARY */}
          {activeTab === 'media' && (
            <div className="space-y-6">
              <form onSubmit={saveMedia} className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#073B26]">Image & Video Library</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Asset Title"
                    value={mediaForm.title}
                    onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <select
                    value={mediaForm.mediaType}
                    onChange={(e) => setMediaForm({ ...mediaForm, mediaType: e.target.value as 'image' | 'video' })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Category"
                    value={mediaForm.category}
                    onChange={(e) => setMediaForm({ ...mediaForm, category: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="/src/assets/... or https://..."
                    value={mediaForm.url}
                    onChange={(e) => setMediaForm({ ...mediaForm, url: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Accessible Alt Text"
                    value={mediaForm.altText}
                    onChange={(e) => setMediaForm({ ...mediaForm, altText: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!canEditContent || busy}
                  className="rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                >
                  Add Media Asset
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {adminMedia.map((m) => (
                  <div key={m.id} className="rounded-xl bg-white border border-[#0B462E]/12 p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#8B6A24]">{m.mediaType.toUpperCase()} · {m.category}</p>
                      <p className="text-sm font-semibold text-[#073B26] truncate">{m.title}</p>
                      <p className="text-xs text-[#557063] truncate">{m.url}</p>
                    </div>
                    {canEditContent && (
                      <button
                        type="button"
                        onClick={() => void handleDelete('media', m.id)}
                        className="text-red-700 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NEWS */}
          {activeTab === 'news' && (
            <div className="space-y-6">
              <form onSubmit={saveNews} className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#073B26]">Publish News, Press Release or Event</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Headline Title"
                    value={newsForm.title}
                    onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <select
                    value={newsForm.kind}
                    onChange={(e) => setNewsForm({ ...newsForm, kind: e.target.value as NewsItem['kind'] })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  >
                    <option value="news">News</option>
                    <option value="press">Press Release</option>
                    <option value="event">Event</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Published Date (e.g., 2026-12-15)"
                    value={newsForm.publishedDate}
                    onChange={(e) => setNewsForm({ ...newsForm, publishedDate: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Summary excerpt"
                  value={newsForm.excerpt}
                  onChange={(e) => setNewsForm({ ...newsForm, excerpt: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <textarea
                  rows={4}
                  placeholder="Full article body"
                  value={newsForm.content}
                  onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={!canEditContent || busy}
                  className="rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                >
                  Save News Entry
                </button>
              </form>

              <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-3">
                {adminNews.map((n) => (
                  <div key={n.id} className="flex items-center justify-between py-2 border-b border-[#0B462E]/10 text-sm">
                    <div>
                      <span className="font-semibold text-[#073B26]">{n.title}</span>
                      <span className="text-xs text-[#557063] ml-2">{n.kind} · {n.publishedDate}</span>
                    </div>
                    {canEditContent && (
                      <button
                        type="button"
                        onClick={() => void handleDelete('news', n.id)}
                        className="text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ENQUIRY INBOX */}
          {activeTab === 'enquiries' && (
            <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
              <h2 className="font-editorial text-2xl font-bold text-[#073B26]">
                Enquiry & Lead Inbox ({adminEnquiries.length})
              </h2>
              {adminEnquiries.length === 0 ? (
                <p className="text-sm text-[#4A6357]">No inbound enquiries recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {adminEnquiries.map((enq) => (
                    <div key={enq.id} className="rounded-xl border border-[#0B462E]/12 p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#073B26]">
                          {enq.fullName} · <span className="text-xs font-medium text-[#8B6A24] uppercase">{enq.enquiryType}</span>
                        </p>
                        <div className="flex items-center gap-2">
                          <select
                            value={enq.status}
                            onChange={(e) => void updateEnquiryStatus(enq.id, e.target.value as Enquiry['status'])}
                            className="rounded border border-[#0B462E]/20 px-2 py-1 text-xs font-semibold"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="archived">Archived</option>
                          </select>
                          {isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => void handleDelete('enquiries', enq.id)}
                              className="text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-[#4A6357]">
                        {enq.email} {enq.phone ? `· ${enq.phone}` : ''} {enq.organization ? `· ${enq.organization}` : ''} {enq.country ? `· ${enq.country}` : ''}
                      </p>
                      {enq.productInterest && (
                        <p className="text-xs font-medium text-[#0B5D3B]">Interest: {enq.productInterest}</p>
                      )}
                      <p className="text-sm text-[#244335]">{enq.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PARTNERS */}
          {activeTab === 'partners' && (
            <div className="space-y-6">
              {canEditContent && (
                <form onSubmit={savePartner} className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
                  <h2 className="font-editorial text-2xl font-bold text-[#073B26]">Customer, Importer & Farmer Partner Registry</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Organization Name"
                      value={partnerForm.organizationName}
                      onChange={(e) => setPartnerForm({ ...partnerForm, organizationName: e.target.value })}
                      className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                    />
                    <select
                      value={partnerForm.partnerType}
                      onChange={(e) => setPartnerForm({ ...partnerForm, partnerType: e.target.value as PartnerRecord['partnerType'] })}
                      className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                    >
                      <option value="buyer">Domestic Buyer</option>
                      <option value="importer">International Importer</option>
                      <option value="supplier">Supplier</option>
                      <option value="farmer_group">Farmer Cooperative</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Region"
                      value={partnerForm.regionNote}
                      onChange={(e) => setPartnerForm({ ...partnerForm, regionNote: e.target.value })}
                      className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Primary Contact Name"
                      value={partnerForm.contactName}
                      onChange={(e) => setPartnerForm({ ...partnerForm, contactName: e.target.value })}
                      className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                    />
                    <input
                      type="email"
                      placeholder="Contact Email"
                      value={partnerForm.contactEmail}
                      onChange={(e) => setPartnerForm({ ...partnerForm, contactEmail: e.target.value })}
                      className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Account notes"
                    value={partnerForm.notes}
                    onChange={(e) => setPartnerForm({ ...partnerForm, notes: e.target.value })}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                  >
                    Add Partner Record
                  </button>
                </form>
              )}

              <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-3">
                <h3 className="font-editorial text-xl font-bold text-[#073B26]">Registered Partners ({adminPartners.length})</h3>
                {adminPartners.map((pt) => (
                  <div key={pt.id} className="flex items-center justify-between py-2.5 border-b border-[#0B462E]/10 text-sm">
                    <div>
                      <p className="font-semibold text-[#073B26]">{pt.organizationName}</p>
                      <p className="text-xs text-[#557063]">{pt.partnerType} · {pt.regionNote} · {pt.contactEmail}</p>
                    </div>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => void handleDelete('partners', pt.id)}
                        className="text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CAREERS & APPLICATIONS */}
          {activeTab === 'careers' && (
            <div className="space-y-6">
              {canEditContent && (
                <form onSubmit={saveJob} className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
                  <h2 className="font-editorial text-2xl font-bold text-[#073B26]">Post New Job or Internship</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Job Title"
                      value={jobForm.title}
                      onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                      className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Department"
                      value={jobForm.department}
                      onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
                      className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                    />
                    <select
                      value={jobForm.employmentType}
                      onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value as JobListing['employmentType'] })}
                      className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                    >
                      <option value="Full-Time">Full-Time</option>
                      <option value="Internship">Internship</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Location Note"
                    value={jobForm.locationNote}
                    onChange={(e) => setJobForm({ ...jobForm, locationNote: e.target.value })}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Role summary"
                    value={jobForm.summary}
                    onChange={(e) => setJobForm({ ...jobForm, summary: e.target.value })}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Requirements (comma-separated)"
                    value={jobForm.requirementsCsv}
                    onChange={(e) => setJobForm({ ...jobForm, requirementsCsv: e.target.value })}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                  >
                    Publish Opening
                  </button>
                </form>
              )}

              <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-3">
                <h3 className="font-editorial text-xl font-bold text-[#073B26]">
                  Candidate Applications ({adminApps.length})
                </h3>
                {adminApps.map((app) => (
                  <div key={app.id} className="rounded-xl border border-[#0B462E]/12 p-4 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#073B26]">
                        {app.applicantName} · <span className="text-xs font-medium text-[#0B5D3B]">{app.jobTitle}</span>
                      </p>
                      <select
                        value={app.status}
                        onChange={(e) => void updateAppStatus(app.id, e.target.value as CareerApplication['status'])}
                        className="rounded border border-[#0B462E]/20 px-2 py-1 text-xs font-semibold"
                      >
                        <option value="received">Received</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <p className="text-xs text-[#557063]">{app.email} · {app.phone} · {app.experienceSummary}</p>
                    <p className="text-sm text-[#244335]">{app.coverNote}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SEO SETTINGS */}
          {activeTab === 'seo' && (
            <div className="space-y-6">
              <form onSubmit={saveSeo} className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#073B26]">Per-Route SEO Metadata</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Route (e.g., /, /products, /contact)"
                    value={seoForm.route}
                    onChange={(e) => setSeoForm({ ...seoForm, route: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Meta Title"
                    value={seoForm.title}
                    onChange={(e) => setSeoForm({ ...seoForm, title: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Meta Description"
                  value={seoForm.description}
                  onChange={(e) => setSeoForm({ ...seoForm, description: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Keywords (comma-separated)"
                  value={seoForm.keywords}
                  onChange={(e) => setSeoForm({ ...seoForm, keywords: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="OpenGraph Title"
                    value={seoForm.ogTitle}
                    onChange={(e) => setSeoForm({ ...seoForm, ogTitle: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="OpenGraph Description"
                    value={seoForm.ogDescription}
                    onChange={(e) => setSeoForm({ ...seoForm, ogDescription: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!canEditContent || busy}
                  className="rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                >
                  Save SEO Config
                </button>
              </form>

              <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-2">
                {adminSeo.map((s) => (
                  <div key={s.id} className="flex items-center justify-between py-2 border-b border-[#0B462E]/10 text-sm">
                    <span>
                      <strong className="font-mono text-xs text-[#8B6A24] mr-2">{s.route}</strong>
                      <span className="text-[#073B26]">{s.title}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSeoForm({
                          route: s.route,
                          title: s.title,
                          description: s.description,
                          keywords: s.keywords,
                          ogTitle: s.ogTitle,
                          ogDescription: s.ogDescription,
                        })
                      }
                      className="text-xs font-semibold text-[#0B5D3B] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* USER ROLES (SUPER ADMIN ONLY) */}
          {activeTab === 'roles' && isSuperAdmin && (
            <div className="space-y-6">
              <form onSubmit={saveRole} className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#073B26]">Role-Based Access Control (RBAC)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Firebase User UID"
                    value={roleForm.uid}
                    onChange={(e) => setRoleForm({ ...roleForm, uid: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm font-mono"
                  />
                  <input
                    type="email"
                    required
                    placeholder="User Email"
                    value={roleForm.email}
                    onChange={(e) => setRoleForm({ ...roleForm, email: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Display Name"
                    value={roleForm.displayName}
                    onChange={(e) => setRoleForm({ ...roleForm, displayName: e.target.value })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                  <select
                    value={roleForm.role}
                    onChange={(e) => setRoleForm({ ...roleForm, role: e.target.value as UserRoleType })}
                    className="rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  >
                    <option value="super_admin">super_admin</option>
                    <option value="editor">editor</option>
                    <option value="reviewer">reviewer</option>
                  </select>
                  <label className="inline-flex items-center gap-2 text-sm text-[#073B26]">
                    <input
                      type="checkbox"
                      checked={roleForm.active}
                      onChange={(e) => setRoleForm({ ...roleForm, active: e.target.checked })}
                    />
                    <span>Active</span>
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                >
                  Assign User Role
                </button>
              </form>

              <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-2">
                {adminRoles.map((r) => (
                  <div key={r.id} className="flex items-center justify-between py-2 border-b border-[#0B462E]/10 text-sm">
                    <div>
                      <span className="font-semibold text-[#073B26]">{r.email}</span>
                      <span className="text-xs font-mono text-[#8B6A24] ml-2">{r.role}</span>
                      <span className="text-xs text-[#557063] ml-2">({r.uid})</span>
                    </div>
                    {r.uid !== user.uid && (
                      <button
                        type="button"
                        onClick={() => void handleDelete('roles', r.uid)}
                        className="text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WEBSITE SETTINGS (SUPER ADMIN ONLY) */}
          {activeTab === 'settings' && isSuperAdmin && (
            <form onSubmit={saveSettings} className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
              <h2 className="font-editorial text-2xl font-bold text-[#073B26]">Global Website Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1E3B2E] mb-1">Brand Name</label>
                  <input
                    type="text"
                    required
                    value={adminSettings.siteName}
                    onChange={(e) => setAdminSettings({ ...adminSettings, siteName: e.target.value })}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E3B2E] mb-1">Tagline</label>
                  <input
                    type="text"
                    value={adminSettings.tagline}
                    onChange={(e) => setAdminSettings({ ...adminSettings, tagline: e.target.value })}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E3B2E] mb-1">WhatsApp Business Number (with country code)</label>
                  <input
                    type="text"
                    placeholder="e.g. +919800000000"
                    value={adminSettings.whatsappNumber}
                    onChange={(e) => setAdminSettings({ ...adminSettings, whatsappNumber: e.target.value })}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E3B2E] mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={adminSettings.contactEmail}
                    onChange={(e) => setAdminSettings({ ...adminSettings, contactEmail: e.target.value })}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E3B2E] mb-1">Export Desk Email</label>
                  <input
                    type="email"
                    value={adminSettings.exportEmail}
                    onChange={(e) => setAdminSettings({ ...adminSettings, exportEmail: e.target.value })}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E3B2E] mb-1">Default Language</label>
                  <select
                    value={adminSettings.defaultLanguage}
                    onChange={(e) => setAdminSettings({ ...adminSettings, defaultLanguage: e.target.value as LanguageCode })}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="mr">Marathi</option>
                    <option value="es">Spanish</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E3B2E] mb-1">Headquarters Address</label>
                <input
                  type="text"
                  value={adminSettings.headquartersNote}
                  onChange={(e) => setAdminSettings({ ...adminSettings, headquartersNote: e.target.value })}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3 py-2 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-[#073B26]">
                <input
                  type="checkbox"
                  checked={adminSettings.enable3DHero}
                  onChange={(e) => setAdminSettings({ ...adminSettings, enable3DHero: e.target.checked })}
                />
                <span>Enable Interactive 3D Farmland Hero Landscape</span>
              </label>
              <div>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-6 py-3 cursor-pointer"
                >
                  Save Global Settings
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};
