import { INITIAL_PORTFOLIO_DATA } from '../data/initialPortfolioData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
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

const LOCAL_PREVIEW_STORAGE_KEY = 'gi_portfolio_local_cms_v1';

function readLocalState(): PortfolioDataState {
  try {
    const raw = window.localStorage.getItem(LOCAL_PREVIEW_STORAGE_KEY);
    if (!raw) return INITIAL_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioDataState>;
    return {
      ...INITIAL_PORTFOLIO_DATA,
      ...parsed,
      profile: { ...INITIAL_PORTFOLIO_DATA.profile, ...(parsed.profile || {}) },
    };
  } catch {
    return INITIAL_PORTFOLIO_DATA;
  }
}

export function writeLocalState(next: PortfolioDataState): void {
  try {
    window.localStorage.setItem(LOCAL_PREVIEW_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues in preview mode
  }
}

export function resetLocalState(): PortfolioDataState {
  try {
    window.localStorage.removeItem(LOCAL_PREVIEW_STORAGE_KEY);
  } catch {
    // Ignore
  }
  return INITIAL_PORTFOLIO_DATA;
}

export async function fetchPortfolioData(isAdmin: boolean): Promise<{
  data: PortfolioDataState;
  source: 'supabase' | 'local-preview' | 'fallback-outage';
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: readLocalState(), source: 'local-preview' };
  }

  try {
    const [
      profileRes,
      socialRes,
      projectsRes,
      galleryRes,
      venturesRes,
      skillsRes,
      experiencesRes,
      educationRes,
      currentlyRes,
      testimonialsRes,
      settingsRes,
      messagesRes,
    ] = await Promise.all([
      supabase.from('profiles').select('*').limit(1).maybeSingle(),
      supabase.from('social_links').select('*').order('display_order', { ascending: true }),
      supabase.from('projects').select('*').order('display_order', { ascending: true }),
      supabase.from('project_gallery').select('*').order('display_order', { ascending: true }),
      supabase.from('ventures').select('*').order('display_order', { ascending: true }),
      supabase.from('skills').select('*').order('display_order', { ascending: true }),
      supabase.from('experiences').select('*').order('display_order', { ascending: true }),
      supabase.from('education').select('*').order('start_date', { ascending: false }),
      supabase.from('currently_building').select('*').order('updated_at', { ascending: false }),
      supabase.from('testimonials').select('*'),
      supabase.from('site_settings').select('*'),
      isAdmin
        ? supabase.from('contact_messages').select('*').order('created_at', { ascending: false })
        : Promise.resolve({ data: [] as ContactMessage[], error: null }),
    ]);

    const firstError = [
      profileRes.error,
      socialRes.error,
      projectsRes.error,
      venturesRes.error,
      skillsRes.error,
    ].find(Boolean);

    if (firstError) {
      throw new Error(firstError.message);
    }

    const merged: PortfolioDataState = {
      profile: (profileRes.data as Profile | null) || INITIAL_PORTFOLIO_DATA.profile,
      socialLinks: (socialRes.data as SocialLink[] | null) || INITIAL_PORTFOLIO_DATA.socialLinks,
      projects: (projectsRes.data as Project[] | null) || [],
      gallery: (galleryRes.data as ProjectGalleryItem[] | null) || [],
      ventures: (venturesRes.data as Venture[] | null) || [],
      skills: (skillsRes.data as Skill[] | null) || [],
      experiences: (experiencesRes.data as Experience[] | null) || [],
      education: (educationRes.data as Education[] | null) || [],
      currentlyBuilding: (currentlyRes.data as CurrentlyBuildingItem[] | null) || [],
      testimonials: (testimonialsRes.data as Testimonial[] | null) || [],
      messages: (messagesRes.data as ContactMessage[] | null) || [],
      settings:
        (settingsRes.data as SiteSetting[] | null)?.length
          ? (settingsRes.data as SiteSetting[])
          : INITIAL_PORTFOLIO_DATA.settings,
    };

    return { data: merged, source: 'supabase' };
  } catch (err) {
    const raw = err instanceof Error ? err.message : '';
    const isMissingTable =
      raw.includes('schema cache') || raw.includes('does not exist') || raw.includes('PGRST205');
    return {
      data: INITIAL_PORTFOLIO_DATA,
      source: 'fallback-outage',
      error: isMissingTable
        ? 'Supabase is connected, but the portfolio tables were not found yet. Run supabase/migrations/001_initial_schema.sql and 002_seed_initial_catalogue.sql in your Supabase SQL Editor, then click Retry.'
        : raw ||
          'Database is temporarily unreachable. Displaying essential static portfolio information.',
    };
  }
}

export async function submitContactEnquiry(payload: {
  name: string;
  email: string;
  subject: string;
  enquiry_category: string;
  message: string;
}): Promise<{ id: string; storedIn: 'supabase' | 'local-preview' }> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('contact_messages').insert([
      {
        name: payload.name.trim(),
        email: payload.email.trim(),
        subject: payload.subject.trim(),
        enquiry_category: payload.enquiry_category.trim(),
        message: payload.message.trim(),
        status: 'unread',
      },
    ]);

    if (error) {
      throw new Error(error.message);
    }
    return { id: `submitted-${Date.now()}`, storedIn: 'supabase' };
  }

  const current = readLocalState();
  const id = `msg-${Date.now()}`;
  const entry: ContactMessage = {
    id,
    name: payload.name.trim(),
    email: payload.email.trim(),
    subject: payload.subject.trim(),
    enquiry_category: payload.enquiry_category.trim(),
    message: payload.message.trim(),
    created_at: new Date().toISOString(),
    status: 'unread',
  };
  writeLocalState({ ...current, messages: [entry, ...current.messages] });
  return { id, storedIn: 'local-preview' };
}

export async function verifyAdminAccount(userId: string): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return false;
  return Boolean(data?.user_id);
}
