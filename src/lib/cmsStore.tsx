import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_SUPER_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from './firebase';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_JOBS,
  DEFAULT_MEDIA,
  DEFAULT_NEWS,
  DEFAULT_PAGES,
  DEFAULT_PRODUCTS,
  DEFAULT_SEO,
  DEFAULT_SETTINGS,
} from './seedData';
import { TRANSLATIONS } from './i18n';
import {
  EMAIL_PATTERN,
  VALIDATION_LIMITS,
  type CareerApplication,
  type Enquiry,
  type JobListing,
  type LanguageCode,
  type MediaAsset,
  type NewsItem,
  type PageContent,
  type Product,
  type ProductCategory,
  type SeoConfig,
  type UserRoleRecord,
  type UserRoleType,
  type WebsiteSettings,
} from './types';

interface CmsContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (typeof TRANSLATIONS)['en'];
  settings: WebsiteSettings;
  pages: PageContent[];
  categories: ProductCategory[];
  products: Product[];
  media: MediaAsset[];
  news: NewsItem[];
  jobs: JobListing[];
  seoConfigs: SeoConfig[];
  loading: boolean;
  dbConnected: boolean;
  authReady: boolean;
  user: User | null;
  userRole: UserRoleType | null;
  signInWithGoogle: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  getPageBySlug: (slug: string) => PageContent | undefined;
  getSeoForRoute: (route: string) => SeoConfig | undefined;
  submitEnquiry: (
    payload: Omit<Enquiry, 'id' | 'status' | 'createdAt'>
  ) => Promise<{ ok: true; id: string }>;
  submitApplication: (
    payload: Omit<CareerApplication, 'id' | 'status' | 'createdAt'>
  ) => Promise<{ ok: true; id: string }>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [pages, setPages] = useState<PageContent[]>(DEFAULT_PAGES);
  const [categories, setCategories] = useState<ProductCategory[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [media, setMedia] = useState<MediaAsset[]>(DEFAULT_MEDIA);
  const [news, setNews] = useState<NewsItem[]>(DEFAULT_NEWS);
  const [jobs, setJobs] = useState<JobListing[]>(DEFAULT_JOBS);
  const [seoConfigs, setSeoConfigs] = useState<SeoConfig[]>(DEFAULT_SEO);

  const [loading, setLoading] = useState<boolean>(true);
  const [dbConnected, setDbConnected] = useState<boolean>(true);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<UserRoleType | null>(null);

  const loadPublicData = useCallback(async () => {
    setLoading(true);
    try {
      const connected = await testFirestoreConnection();
      setDbConnected(connected);

      const [
        settingsSnap,
        pagesSnap,
        categoriesSnap,
        productsSnap,
        mediaSnap,
        newsSnap,
        jobsSnap,
        seoSnap,
      ] = await Promise.all([
        getDoc(doc(db, 'settings', 'global')),
        getDocs(query(collection(db, 'pages'), limit(30))),
        getDocs(query(collection(db, 'categories'), limit(30))),
        getDocs(
          query(
            collection(db, 'products'),
            where('status', '==', 'published'),
            limit(50)
          )
        ),
        getDocs(query(collection(db, 'media'), limit(50))),
        getDocs(
          query(
            collection(db, 'news'),
            where('status', '==', 'published'),
            limit(30)
          )
        ),
        getDocs(
          query(
            collection(db, 'jobs'),
            where('status', '==', 'published'),
            limit(30)
          )
        ),
        getDocs(query(collection(db, 'seo'), limit(30))),
      ]);

      if (settingsSnap.exists()) {
        const s = settingsSnap.data() as WebsiteSettings;
        const resolvedSettings: WebsiteSettings = {
          ...DEFAULT_SETTINGS,
          ...s,
          id: settingsSnap.id,
          whatsappNumber: s.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber,
          contactEmail:
            !s.contactEmail || s.contactEmail === 'contact@samatiagro.example'
              ? DEFAULT_SETTINGS.contactEmail
              : s.contactEmail,
          exportEmail:
            !s.exportEmail || s.exportEmail === 'exports@samatiagro.example'
              ? DEFAULT_SETTINGS.exportEmail
              : s.exportEmail,
          headquartersNote:
            !s.headquartersNote || s.headquartersNote.includes('Editable Placeholder')
              ? DEFAULT_SETTINGS.headquartersNote
              : s.headquartersNote,
        };
        setSettings(resolvedSettings);
        if (s.defaultLanguage) {
          setLanguage((prev) => prev || s.defaultLanguage);
        }
      }

      if (!pagesSnap.empty) {
        const list = pagesSnap.docs.map((d) => ({ ...(d.data() as PageContent), id: d.id }));
        const merged = [...DEFAULT_PAGES];
        for (const remote of list) {
          const idx = merged.findIndex((p) => p.slug === remote.slug || p.id === remote.id);
          if (idx >= 0) merged[idx] = remote;
          else merged.push(remote);
        }
        setPages(merged);
      }

      if (!categoriesSnap.empty) {
        const list = categoriesSnap.docs
          .map((d) => ({ ...(d.data() as ProductCategory), id: d.id }))
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setCategories(list);
      }

      if (!productsSnap.empty) {
        setProducts(productsSnap.docs.map((d) => ({ ...(d.data() as Product), id: d.id })));
      }

      if (!mediaSnap.empty) {
        setMedia(mediaSnap.docs.map((d) => ({ ...(d.data() as MediaAsset), id: d.id })));
      }

      if (!newsSnap.empty) {
        setNews(newsSnap.docs.map((d) => ({ ...(d.data() as NewsItem), id: d.id })));
      }

      if (!jobsSnap.empty) {
        setJobs(jobsSnap.docs.map((d) => ({ ...(d.data() as JobListing), id: d.id })));
      }

      if (!seoSnap.empty) {
        const list = seoSnap.docs.map((d) => ({ ...(d.data() as SeoConfig), id: d.id }));
        setSeoConfigs(list);
      }
    } catch (err) {
      console.error('Public CMS load fallback:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser || !nextUser.emailVerified) {
        setUserRole(null);
        setAuthReady(true);
        return;
      }

      if (nextUser.email === BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
        setUserRole('super_admin');
        setAuthReady(true);
        return;
      }

      try {
        const roleSnap = await getDoc(doc(db, 'roles', nextUser.uid));
        if (roleSnap.exists()) {
          const data = roleSnap.data() as UserRoleRecord;
          setUserRole(data.active ? data.role : null);
        } else {
          setUserRole(null);
        }
      } catch {
        setUserRole(null);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
    setUserRole(null);
  }, []);

  const getPageBySlug = useCallback(
    (slug: string) => pages.find((p) => p.slug === slug || p.id === slug),
    [pages]
  );

  const getSeoForRoute = useCallback(
    (route: string) => seoConfigs.find((s) => s.route === route),
    [seoConfigs]
  );

  const submitEnquiry = useCallback(
    async (payload: Omit<Enquiry, 'id' | 'status' | 'createdAt'>): Promise<{ ok: true; id: string }> => {
      const fullName = payload.fullName.trim();
      const email = payload.email.trim();
      const organization = payload.organization.trim();
      const phone = payload.phone.trim();
      const country = payload.country.trim();
      const productInterest = payload.productInterest.trim();
      const message = payload.message.trim();

      if (fullName.length < 2 || fullName.length > 120) {
        throw new Error('Please enter a valid full name (2–120 characters).');
      }
      if (!EMAIL_PATTERN.test(email) || email.length > VALIDATION_LIMITS.emailMax) {
        throw new Error('Please provide a valid email address.');
      }
      if (phone.length > VALIDATION_LIMITS.phoneMax) {
        throw new Error('Phone number exceeds maximum length.');
      }
      if (message.length > VALIDATION_LIMITS.messageMax) {
        throw new Error('Message exceeds 2,000 characters.');
      }

      const id = makeSafeId('enq');
      const path = `enquiries/${id}`;
      try {
        await setDoc(doc(db, 'enquiries', id), {
          enquiryType: payload.enquiryType,
          fullName,
          organization: organization.slice(0, 160),
          email,
          phone: phone.slice(0, 40),
          country: country.slice(0, 80),
          productInterest: productInterest.slice(0, 160),
          message,
          status: 'new',
          createdAt: serverTimestamp(),
        });
        return { ok: true, id };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    []
  );

  const submitApplication = useCallback(
    async (
      payload: Omit<CareerApplication, 'id' | 'status' | 'createdAt'>
    ): Promise<{ ok: true; id: string }> => {
      const applicantName = payload.applicantName.trim();
      const email = payload.email.trim();
      const phone = payload.phone.trim();
      const experienceSummary = payload.experienceSummary.trim();
      const coverNote = payload.coverNote.trim();

      if (applicantName.length < 2 || applicantName.length > 120) {
        throw new Error('Please enter your full name (2–120 characters).');
      }
      if (!EMAIL_PATTERN.test(email) || email.length > VALIDATION_LIMITS.emailMax) {
        throw new Error('Please enter a valid email address.');
      }
      if (coverNote.length < 10 || coverNote.length > VALIDATION_LIMITS.coverNoteMax) {
        throw new Error('Cover note must be between 10 and 2,500 characters.');
      }

      const id = makeSafeId('app');
      const path = `applications/${id}`;
      try {
        await setDoc(doc(db, 'applications', id), {
          jobId: payload.jobId.slice(0, 128),
          jobTitle: payload.jobTitle.slice(0, 140),
          applicantName,
          email,
          phone: phone.slice(0, 40),
          experienceSummary: experienceSummary.slice(0, 300),
          coverNote,
          status: 'received',
          createdAt: serverTimestamp(),
        });
        return { ok: true, id };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    []
  );

  return (
    <CmsContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        settings,
        pages,
        categories,
        products,
        media,
        news,
        jobs,
        seoConfigs,
        loading,
        dbConnected,
        authReady,
        user,
        userRole,
        signInWithGoogle,
        signOutAdmin,
        refreshPublicData: loadPublicData,
        getPageBySlug,
        getSeoForRoute,
        submitEnquiry,
        submitApplication,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within CmsProvider');
  }
  return ctx;
}
