export type ProjectStatus =
  | 'Completed'
  | 'In development'
  | 'Prototype'
  | 'Concept'
  | 'Research'
  | 'Product specification'
  | 'Proposal'
  | 'Training'
  | 'Campaign'
  | 'Design'
  | 'Archived';

export type VerificationStatus = 'needs_verification' | 'verified' | 'published';

export type ProjectCategory =
  | 'Web Applications'
  | 'SaaS and Business Software'
  | 'AI Solutions'
  | 'Mobile Applications'
  | 'E-commerce'
  | 'Automation'
  | 'Digital Products'
  | 'Creative and Digital Experiences'
  | 'Product Strategy and Research';

export type ContributionType =
  | 'Founder'
  | 'Co-founder'
  | 'Product lead'
  | 'Product designer'
  | 'Full-stack developer'
  | 'Frontend developer'
  | 'Backend developer'
  | 'WordPress developer'
  | 'Plugin developer'
  | 'Automation developer'
  | 'Technical architect'
  | 'Researcher'
  | 'Specification author'
  | 'Creative director'
  | 'Designer'
  | 'Copywriter'
  | 'Trainer'
  | 'Consultant';

export type SkillCategory =
  | 'Frontend'
  | 'Backend'
  | 'CMS and E-commerce'
  | 'Database and Storage'
  | 'AI and Intelligent Systems'
  | 'Automation'
  | 'Deployment and Infrastructure'
  | 'Design and Creative';

export interface Profile {
  id: string;
  full_name: string;
  headline: string;
  positioning_statement: string;
  philosophy_statement: string;
  biography: string;
  location: string;
  email: string;
  phone: string;
  profile_image: string | null;
  cv_file: string | null;
  website: string;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  display_order: number;
  is_visible: boolean;
}

export interface ProjectGalleryItem {
  id: string;
  project_id: string;
  image_url: string;
  caption: string;
  display_order: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  contribution_type: ContributionType;
  role_description: string;
  challenge: string;
  objectives: string;
  approach: string;
  solution: string;
  features: string[];
  outcomes: string;
  technology_stack: string[];
  live_url: string | null;
  github_url: string | null;
  cover_image: string | null;
  is_featured: boolean;
  is_published: boolean;
  verification_status: VerificationStatus;
  verification_notes?: string;
  display_order: number;
  start_date: string | null;
  completion_date: string | null;
  venture_slug?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Venture {
  id: string;
  name: string;
  slug: string;
  description: string;
  industry: string;
  my_role: string;
  status: string;
  website_url: string | null;
  logo_url: string | null;
  cover_image: string | null;
  product_direction: string[];
  founded_date: string | null;
  is_featured: boolean;
  is_published: boolean;
  verification_status: VerificationStatus;
  display_order: number;
}

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  proficiency_label: string | null;
  related_project_slugs: string[];
  display_order: number;
  is_visible: boolean;
}

export interface Experience {
  id: string;
  organisation: string;
  role: string;
  description: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  display_order: number;
  is_published: boolean;
}

export interface Education {
  id: string;
  institution: string;
  qualification: string;
  field_of_study: string;
  start_date: string | null;
  end_date: string | null;
  description: string;
  is_published: boolean;
}

export interface CurrentlyBuildingItem {
  id: string;
  title: string;
  description: string;
  status: string;
  related_project_id: string | null;
  related_venture_id: string | null;
  visual_url: string | null;
  updated_at: string;
  is_visible: boolean;
}

export interface Testimonial {
  id: string;
  client_name: string;
  client_role: string;
  company: string;
  testimonial: string;
  photo: string | null;
  is_approved: boolean;
  is_visible: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  enquiry_category: string;
  message: string;
  created_at: string;
  status: 'unread' | 'read' | 'replied' | 'archived';
}

export interface SiteSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  updated_at: string;
}

export interface PortfolioDataState {
  profile: Profile;
  socialLinks: SocialLink[];
  projects: Project[];
  gallery: ProjectGalleryItem[];
  ventures: Venture[];
  skills: Skill[];
  experiences: Experience[];
  education: Education[];
  currentlyBuilding: CurrentlyBuildingItem[];
  testimonials: Testimonial[];
  messages: ContactMessage[];
  settings: SiteSetting[];
}
