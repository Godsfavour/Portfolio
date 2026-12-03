import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_PORTFOLIO_DATA } from '../data/initialPortfolioData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { generateLocalId } from '../lib/utils';
import {
  fetchPortfolioData,
  resetLocalState,
  submitContactEnquiry,
  verifyAdminAccount,
  writeLocalState,
} from '../services/portfolioService';
import type {
  ContactMessage,
  CurrentlyBuildingItem,
  Education,
  Experience,
  PortfolioDataState,
  Profile,
  Project,
  ProjectGalleryItem,
  SiteSetting,
  Skill,
  SocialLink,
  Testimonial,
  Venture,
} from '../types/portfolio';

interface AdminSession {
  authenticated: boolean;
  mode: 'supabase' | 'local-preview' | 'none';
  email: string | null;
  checking: boolean;
}

interface PortfolioContextValue {
  data: PortfolioDataState;
  loading: boolean;
  dataSource: 'supabase' | 'local-preview' | 'fallback-outage';
  outageMessage: string | null;
  retryFetch: () => Promise<void>;
  admin: AdminSession;
  loginWithSupabase: (email: string, password: string) => Promise<void>;
  enterLocalPreviewAdmin: () => void;
  logoutAdmin: () => Promise<void>;
  resetPreviewData: () => void;

  // Helpers
  getSetting: (key: string, fallback?: string) => string;

  // Public mutation
  sendContactMessage: (payload: {
    name: string;
    email: string;
    subject: string;
    enquiry_category: string;
    message: string;
  }) => Promise<{ id: string; storedIn: 'supabase' | 'local-preview' }>;

  // Admin CRUD mutations
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  upsertProject: (project: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addGalleryItem: (item: Omit<ProjectGalleryItem, 'id'>) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;
  upsertVenture: (venture: Venture) => Promise<void>;
  deleteVenture: (id: string) => Promise<void>;
  upsertSkill: (skill: Skill) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  upsertExperience: (exp: Experience) => Promise<void>;
  deleteExperience: (id: string) => Promise<void>;
  upsertEducation: (edu: Education) => Promise<void>;
  deleteEducation: (id: string) => Promise<void>;
  upsertCurrentlyBuilding: (item: CurrentlyBuildingItem) => Promise<void>;
  deleteCurrentlyBuilding: (id: string) => Promise<void>;
  upsertTestimonial: (item: Testimonial) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  upsertSocialLink: (link: SocialLink) => Promise<void>;
  deleteSocialLink: (id: string) => Promise<void>;
  updateMessageStatus: (id: string, status: ContactMessage['status']) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  upsertSetting: (key: string, value: string) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioDataState>(INITIAL_PORTFOLIO_DATA);
  const [loading, setLoading] = useState<boolean>(true);
  const [dataSource, setDataSource] = useState<'supabase' | 'local-preview' | 'fallback-outage'>(
    isSupabaseConfigured ? 'supabase' : 'local-preview'
  );
  const [outageMessage, setOutageMessage] = useState<string | null>(null);

  const [admin, setAdmin] = useState<AdminSession>({
    authenticated: false,
    mode: 'none',
    email: null,
    checking: isSupabaseConfigured,
  });

  const loadData = useCallback(async (isAdminAuthenticated: boolean) => {
    setLoading(true);
    const result = await fetchPortfolioData(isAdminAuthenticated);
    setData(result.data);
    setDataSource(result.source);
    setOutageMessage(result.error || null);
    setLoading(false);
  }, []);

  // Check Supabase auth session on mount
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAdmin({ authenticated: false, mode: 'none', email: null, checking: false });
      void loadData(false);
      return;
    }

    const client = supabase;
    let mounted = true;
    const initSession = async () => {
      const {
        data: { session },
      } = await client.auth.getSession();

      if (!mounted) return;

      if (session?.user) {
        const allowed = await verifyAdminAccount(session.user.id);
        if (!mounted) return;
        if (allowed) {
          setAdmin({
            authenticated: true,
            mode: 'supabase',
            email: session.user.email || null,
            checking: false,
          });
          await loadData(true);
          return;
        }
        // Authenticated user not in admin_users list
        await client.auth.signOut();
      }
      setAdmin({ authenticated: false, mode: 'none', email: null, checking: false });
      await loadData(false);
    };

    void initSession();

    const { data: listener } = client.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const allowed = await verifyAdminAccount(session.user.id);
        if (!mounted) return;
        if (allowed) {
          setAdmin({
            authenticated: true,
            mode: 'supabase',
            email: session.user.email || null,
            checking: false,
          });
          await loadData(true);
          return;
        }
      }
      setAdmin({ authenticated: false, mode: 'none', email: null, checking: false });
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadData]);

  const retryFetch = useCallback(async () => {
    await loadData(admin.authenticated);
  }, [admin.authenticated, loadData]);

  const loginWithSupabase = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        throw new Error('Supabase is not configured in environment variables.');
      }
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        throw new Error(error.message);
      }
      if (!authData.user) {
        throw new Error('Authentication failed.');
      }
      const allowed = await verifyAdminAccount(authData.user.id);
      if (!allowed) {
        await supabase.auth.signOut();
        throw new Error(
          'This account is not authorised for administrator access. Add the user UUID to the admin_users table in Supabase.'
        );
      }
      setAdmin({
        authenticated: true,
        mode: 'supabase',
        email: authData.user.email || email,
        checking: false,
      });
      await loadData(true);
    },
    [loadData]
  );

  // Strictly only allowed when Supabase is NOT configured (local browser preview sandbox)
  const enterLocalPreviewAdmin = useCallback(() => {
    if (isSupabaseConfigured) return;
    setAdmin({
      authenticated: true,
      mode: 'local-preview',
      email: 'godsfavourinnocent@gmail.com (Local Preview)',
      checking: false,
    });
  }, []);

  const logoutAdmin = useCallback(async () => {
    if (supabase && admin.mode === 'supabase') {
      await supabase.auth.signOut();
    }
    setAdmin({ authenticated: false, mode: 'none', email: null, checking: false });
  }, [admin.mode]);

  const commitLocal = useCallback((updater: (prev: PortfolioDataState) => PortfolioDataState) => {
    setData((prev) => {
      const next = updater(prev);
      if (!isSupabaseConfigured) {
        writeLocalState(next);
      }
      return next;
    });
  }, []);

  const resetPreviewData = useCallback(() => {
    if (isSupabaseConfigured) return;
    const restored = resetLocalState();
    setData(restored);
  }, []);

  const getSetting = useCallback(
    (key: string, fallback = '') => {
      const found = data.settings.find((s) => s.setting_key === key);
      return found?.setting_value ?? fallback;
    },
    [data.settings]
  );

  const sendContactMessage = useCallback(
    async (payload: {
      name: string;
      email: string;
      subject: string;
      enquiry_category: string;
      message: string;
    }) => {
      const res = await submitContactEnquiry(payload);
      if (!isSupabaseConfigured) {
        await loadData(admin.authenticated);
      }
      return res;
    },
    [admin.authenticated, loadData]
  );

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      const updated: Profile = {
        ...data.profile,
        ...patch,
        updated_at: new Date().toISOString(),
      };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('profiles').upsert(updated);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({ ...prev, profile: updated }));
    },
    [commitLocal, data.profile]
  );

  const upsertProject = useCallback(
    async (project: Project) => {
      const stamped: Project = {
        ...project,
        id: project.id || generateLocalId('proj'),
        updated_at: new Date().toISOString(),
      };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('projects').upsert(stamped);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => {
        const exists = prev.projects.some((p) => p.id === stamped.id);
        const list = exists
          ? prev.projects.map((p) => (p.id === stamped.id ? stamped : p))
          : [stamped, ...prev.projects];
        return {
          ...prev,
          projects: list.sort((a, b) => a.display_order - b.display_order),
        };
      });
    },
    [commitLocal]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('projects').delete().eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
        gallery: prev.gallery.filter((g) => g.project_id !== id),
      }));
    },
    [commitLocal]
  );

  const addGalleryItem = useCallback(
    async (item: Omit<ProjectGalleryItem, 'id'>) => {
      const created: ProjectGalleryItem = { ...item, id: generateLocalId('gal') };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('project_gallery').insert(created);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({
        ...prev,
        gallery: [...prev.gallery, created].sort((a, b) => a.display_order - b.display_order),
      }));
    },
    [commitLocal]
  );

  const deleteGalleryItem = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('project_gallery').delete().eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({
        ...prev,
        gallery: prev.gallery.filter((g) => g.id !== id),
      }));
    },
    [commitLocal]
  );

  const upsertVenture = useCallback(
    async (venture: Venture) => {
      const record: Venture = { ...venture, id: venture.id || generateLocalId('ven') };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('ventures').upsert(record);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => {
        const exists = prev.ventures.some((v) => v.id === record.id);
        const list = exists
          ? prev.ventures.map((v) => (v.id === record.id ? record : v))
          : [...prev.ventures, record];
        return { ...prev, ventures: list.sort((a, b) => a.display_order - b.display_order) };
      });
    },
    [commitLocal]
  );

  const deleteVenture = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('ventures').delete().eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({ ...prev, ventures: prev.ventures.filter((v) => v.id !== id) }));
    },
    [commitLocal]
  );

  const upsertSkill = useCallback(
    async (skill: Skill) => {
      const record: Skill = { ...skill, id: skill.id || generateLocalId('sk') };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('skills').upsert(record);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => {
        const exists = prev.skills.some((s) => s.id === record.id);
        const list = exists
          ? prev.skills.map((s) => (s.id === record.id ? record : s))
          : [...prev.skills, record];
        return { ...prev, skills: list.sort((a, b) => a.display_order - b.display_order) };
      });
    },
    [commitLocal]
  );

  const deleteSkill = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('skills').delete().eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({ ...prev, skills: prev.skills.filter((s) => s.id !== id) }));
    },
    [commitLocal]
  );

  const upsertExperience = useCallback(
    async (exp: Experience) => {
      const record: Experience = { ...exp, id: exp.id || generateLocalId('exp') };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('experiences').upsert(record);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => {
        const exists = prev.experiences.some((e) => e.id === record.id);
        const list = exists
          ? prev.experiences.map((e) => (e.id === record.id ? record : e))
          : [...prev.experiences, record];
        return { ...prev, experiences: list.sort((a, b) => a.display_order - b.display_order) };
      });
    },
    [commitLocal]
  );

  const deleteExperience = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('experiences').delete().eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({ ...prev, experiences: prev.experiences.filter((e) => e.id !== id) }));
    },
    [commitLocal]
  );

  const upsertEducation = useCallback(
    async (edu: Education) => {
      const record: Education = { ...edu, id: edu.id || generateLocalId('edu') };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('education').upsert(record);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => {
        const exists = prev.education.some((e) => e.id === record.id);
        const list = exists
          ? prev.education.map((e) => (e.id === record.id ? record : e))
          : [...prev.education, record];
        return { ...prev, education: list };
      });
    },
    [commitLocal]
  );

  const deleteEducation = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('education').delete().eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({ ...prev, education: prev.education.filter((e) => e.id !== id) }));
    },
    [commitLocal]
  );

  const upsertCurrentlyBuilding = useCallback(
    async (item: CurrentlyBuildingItem) => {
      const record: CurrentlyBuildingItem = {
        ...item,
        id: item.id || generateLocalId('cb'),
        updated_at: new Date().toISOString(),
      };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('currently_building').upsert(record);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => {
        const exists = prev.currentlyBuilding.some((c) => c.id === record.id);
        const list = exists
          ? prev.currentlyBuilding.map((c) => (c.id === record.id ? record : c))
          : [record, ...prev.currentlyBuilding];
        return { ...prev, currentlyBuilding: list };
      });
    },
    [commitLocal]
  );

  const deleteCurrentlyBuilding = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('currently_building').delete().eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({
        ...prev,
        currentlyBuilding: prev.currentlyBuilding.filter((c) => c.id !== id),
      }));
    },
    [commitLocal]
  );

  const upsertTestimonial = useCallback(
    async (item: Testimonial) => {
      const record: Testimonial = { ...item, id: item.id || generateLocalId('tst') };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('testimonials').upsert(record);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => {
        const exists = prev.testimonials.some((t) => t.id === record.id);
        const list = exists
          ? prev.testimonials.map((t) => (t.id === record.id ? record : t))
          : [record, ...prev.testimonials];
        return { ...prev, testimonials: list };
      });
    },
    [commitLocal]
  );

  const deleteTestimonial = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('testimonials').delete().eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({
        ...prev,
        testimonials: prev.testimonials.filter((t) => t.id !== id),
      }));
    },
    [commitLocal]
  );

  const upsertSocialLink = useCallback(
    async (link: SocialLink) => {
      const record: SocialLink = { ...link, id: link.id || generateLocalId('soc') };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('social_links').upsert(record);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => {
        const exists = prev.socialLinks.some((s) => s.id === record.id);
        const list = exists
          ? prev.socialLinks.map((s) => (s.id === record.id ? record : s))
          : [...prev.socialLinks, record];
        return { ...prev, socialLinks: list.sort((a, b) => a.display_order - b.display_order) };
      });
    },
    [commitLocal]
  );

  const deleteSocialLink = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('social_links').delete().eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({
        ...prev,
        socialLinks: prev.socialLinks.filter((s) => s.id !== id),
      }));
    },
    [commitLocal]
  );

  const updateMessageStatus = useCallback(
    async (id: string, status: ContactMessage['status']) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({
        ...prev,
        messages: prev.messages.map((m) => (m.id === id ? { ...m, status } : m)),
      }));
    },
    [commitLocal]
  );

  const deleteMessage = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('contact_messages').delete().eq('id', id);
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => ({ ...prev, messages: prev.messages.filter((m) => m.id !== id) }));
    },
    [commitLocal]
  );

  const upsertSetting = useCallback(
    async (key: string, value: string) => {
      const existing = data.settings.find((s) => s.setting_key === key);
      const record: SiteSetting = {
        id: existing?.id || generateLocalId('set'),
        setting_key: key,
        setting_value: value,
        updated_at: new Date().toISOString(),
      };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase
          .from('site_settings')
          .upsert(record, { onConflict: 'setting_key' });
        if (error) throw new Error(error.message);
      }
      commitLocal((prev) => {
        const exists = prev.settings.some((s) => s.setting_key === key);
        const list = exists
          ? prev.settings.map((s) => (s.setting_key === key ? record : s))
          : [...prev.settings, record];
        return { ...prev, settings: list };
      });
    },
    [commitLocal, data.settings]
  );

  const value = useMemo<PortfolioContextValue>(
    () => ({
      data,
      loading,
      dataSource,
      outageMessage,
      retryFetch,
      admin,
      loginWithSupabase,
      enterLocalPreviewAdmin,
      logoutAdmin,
      resetPreviewData,
      getSetting,
      sendContactMessage,
      updateProfile,
      upsertProject,
      deleteProject,
      addGalleryItem,
      deleteGalleryItem,
      upsertVenture,
      deleteVenture,
      upsertSkill,
      deleteSkill,
      upsertExperience,
      deleteExperience,
      upsertEducation,
      deleteEducation,
      upsertCurrentlyBuilding,
      deleteCurrentlyBuilding,
      upsertTestimonial,
      deleteTestimonial,
      upsertSocialLink,
      deleteSocialLink,
      updateMessageStatus,
      deleteMessage,
      upsertSetting,
    }),
    [
      data,
      loading,
      dataSource,
      outageMessage,
      retryFetch,
      admin,
      loginWithSupabase,
      enterLocalPreviewAdmin,
      logoutAdmin,
      resetPreviewData,
      getSetting,
      sendContactMessage,
      updateProfile,
      upsertProject,
      deleteProject,
      addGalleryItem,
      deleteGalleryItem,
      upsertVenture,
      deleteVenture,
      upsertSkill,
      deleteSkill,
      upsertExperience,
      deleteExperience,
      upsertEducation,
      deleteEducation,
      upsertCurrentlyBuilding,
      deleteCurrentlyBuilding,
      upsertTestimonial,
      deleteTestimonial,
      upsertSocialLink,
      deleteSocialLink,
      updateMessageStatus,
      deleteMessage,
      upsertSetting,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
