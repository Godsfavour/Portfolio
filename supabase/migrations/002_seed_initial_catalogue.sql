-- =============================================================================
-- Godsfavour Innocent Portfolio — Initial Draft Content Inventory Seed
-- IMPORTANT: All initial project records are seeded as unpublished drafts
-- (`is_published = false`, `verification_status = 'needs_verification'`)
-- so the administrator can verify and selectively publish them from /admin.
-- =============================================================================

insert into public.profiles (
  id, full_name, headline, positioning_statement, philosophy_statement,
  biography, location, email, phone, website
)
values (
  'profile-godsfavour',
  'Godsfavour Innocent',
  'Full-Stack Developer | AI Solutions Developer | Technology Entrepreneur',
  'I build digital products, intelligent systems and technology solutions that turn ideas into meaningful experiences.',
  'I believe technology is most valuable when it solves real problems. My work sits at the intersection of software development, artificial intelligence, business and creativity. I enjoy taking ideas, understanding the problems behind them and turning them into practical digital solutions.',
  '',
  'Nigeria',
  'godsfavourinnocent@gmail.com',
  '+2348136803706',
  'https://godsfavour.faiiya.com.ng'
)
on conflict (id) do nothing;

insert into public.social_links (id, platform, url, display_order, is_visible)
values
  ('soc-github', 'GitHub', 'https://github.com/Godsfavour', 1, true),
  ('soc-linkedin', 'LinkedIn', 'https://www.linkedin.com/in/godsfavouri/', 2, true)
on conflict (id) do nothing;

insert into public.site_settings (id, setting_key, setting_value)
values
  ('set-hero-support', 'hero_supporting_copy', 'From web applications and AI-powered tools to business platforms and digital ventures, I turn ideas into functional products and experiences.'),
  ('set-closing-headline', 'closing_headline', 'Have an idea worth building?'),
  ('set-closing-subcopy', 'closing_subcopy', 'Let''s explore what we can create together.'),
  ('set-footer-tagline', 'footer_tagline', 'Building ideas into digital experiences.')
on conflict (setting_key) do nothing;

-- Ventures (seeded as drafts pending verification unless confirmed in /admin/ventures)
insert into public.ventures (
  id, name, slug, description, industry, my_role, status, website_url,
  product_direction, is_featured, is_published, verification_status, display_order
)
values
  ('ven-01-faiiya', 'Faiiya Tech Solutions', 'faiiya-tech-solutions',
   'Technology company delivering websites, web applications, custom software, AI automation, branding, digital marketing, and digital skills training.',
   'Technology & Digital Solutions', 'Founder & CEO', 'Active Venture', null,
   '["Website & web application development", "Custom software solutions", "AI solutions & automation", "Branding, marketing & digital skills training"]'::jsonb,
   true, false, 'needs_verification', 1),
  ('ven-02-sewit', 'Sewit NG Ventures', 'sewit-ng-ventures',
   'Fashion-tech startup connecting customers with fashion designers and tailors, including AI-assisted fitting, fabric marketplace, and escrow concepts.',
   'Fashion Technology', 'Co-founder', 'Product Strategy & Specification', null,
   '["Customer & tailor connections", "AI-assisted fitting concept", "Fabric marketplace & escrow architecture", "Customer app, tailor dashboard & admin roadmap"]'::jsonb,
   true, false, 'needs_verification', 2),
  ('ven-03-emily', 'Emily Shopping Mall', 'emily-shopping-mall',
   'E-commerce and multi-vendor marketplace platform serving Ekiti and surrounding parts of western Nigeria.',
   'E-commerce & Marketplace', 'Founder & Lead Web Developer', 'Marketplace Initiative', 'https://emily.ng',
   '["Multi-vendor e-commerce platform", "Serving Ekiti and western Nigeria"]'::jsonb,
   true, false, 'needs_verification', 3),
  ('ven-04-amarify', 'Amarify', 'amarify',
   'Ad-free Android music streaming product focused on Nigerian gospel music.',
   'Digital Music Product', 'Product Lead', 'Needs verification', null,
   '["Ad-free Nigerian gospel streaming", "Product requirements & music API research"]'::jsonb,
   false, false, 'needs_verification', 4),
  ('ven-05-oluporium', 'Oluporium Academy', 'oluporium-academy',
   'Online learning initiative offering digital skills education and free computer training for primary school students.',
   'Education & Digital Skills', 'Role pending verification', 'Needs verification', null,
   '["Digital skills education", "Free computer training for primary school students"]'::jsonb,
   false, false, 'needs_verification', 5)
on conflict (id) do nothing;

-- All 35 Projects from the initial catalogue (strictly unpublished drafts awaiting verification)
insert into public.projects (
  id, title, slug, short_description, category, status, contribution_type,
  role_description, technology_stack, live_url, is_featured, is_published,
  verification_status, display_order, venture_slug
)
values
  ('proj-01-regflow', 'REGFLOW', 'regflow', 'Multi-tenant registration and loan application management SaaS platform replacing paper-based workflows.', 'SaaS and Business Software', 'In development', 'Founder', 'Founder, Product Designer, Full-Stack Developer and Technical Architect.', '["React", "TypeScript", "Supabase", "PostgreSQL", "Supabase Storage", "pdf-lib", "GitHub", "Vercel"]'::jsonb, null, true, false, 'needs_verification', 1, 'faiiya-tech-solutions'),
  ('proj-02-amarify', 'Amarify', 'amarify', 'Ad-free Android music streaming application focused on Nigerian gospel music.', 'Mobile Applications', 'Product specification', 'Product lead', 'Product leadership, PRD, design direction and music API research.', '[]'::jsonb, null, false, false, 'needs_verification', 2, 'amarify'),
  ('proj-03-faiiya-pledge', 'Faiiya Pledge', 'faiiya-pledge', 'Android application concept/specification for tracking project pledges, contributions and fulfilment.', 'Product Strategy and Research', 'Product specification', 'Specification author', 'Product specification author.', '["Firebase / Firestore"]'::jsonb, null, false, false, 'needs_verification', 3, 'faiiya-tech-solutions'),
  ('proj-04-event-qr', 'Event Registration, QR Badge and DP Generator System', 'event-registration-qr-badge-dp-generator', 'Event registration workflow with digital DP generation, QR codes, PDF badges, and automated email delivery.', 'Automation', 'Completed', 'Full-stack developer', 'Full-Stack Developer and Automation Architect.', '["Google Apps Script", "HTML", "CSS", "JavaScript"]'::jsonb, null, true, false, 'needs_verification', 4, 'faiiya-tech-solutions'),
  ('proj-05-vow-tv', 'Vow TV Academy Certificate Portal', 'vow-tv-academy-certificate-portal', 'Web application for uploading batch certificate PDFs, splitting them, previewing, and downloading.', 'Web Applications', 'Completed', 'Full-stack developer', 'Backend and Full-Stack Web Developer.', '["Python", "Flask"]'::jsonb, null, true, false, 'needs_verification', 5, null),
  ('proj-06-vesterlyn-portal', 'Vesterlyn Project Progress Portal', 'vesterlyn-project-progress-portal', 'Client-facing project progress dashboard with milestones, deliverables, approvals, and notifications.', 'Web Applications', 'Completed', 'Full-stack developer', 'Full-Stack Developer.', '["Supabase", "OneSignal"]'::jsonb, null, false, false, 'needs_verification', 6, null),
  ('proj-07-ai-business-plan', 'AI Business Plan Generator', 'ai-business-plan-generator', 'AI-powered business plan generation tool built around WordPress with PDF/DOCX export and email delivery.', 'AI Solutions', 'Prototype', 'WordPress developer', 'WordPress Developer and AI Integration Developer.', '["WordPress", "AI API Integration"]'::jsonb, null, false, false, 'needs_verification', 7, null),
  ('proj-08-ai-python-timeline', 'Interactive AI and Python Insights Timeline', 'interactive-ai-python-insights-timeline', 'Multi-page interactive experience visualising milestones in Python and artificial intelligence.', 'Creative and Digital Experiences', 'Completed', 'Frontend developer', 'Frontend Web Developer.', '["HTML", "CSS"]'::jsonb, null, false, false, 'needs_verification', 8, null),
  ('proj-09-faiiya-pay', 'Faiiya Pay', 'faiiya-pay', 'WordPress/WooCommerce digital wallet and referral plugin with Monnify Direct Virtual Account integration.', 'Digital Products', 'Prototype', 'Plugin developer', 'WordPress Plugin Developer.', '["WordPress", "WooCommerce", "PHP", "Monnify"]'::jsonb, null, false, false, 'needs_verification', 9, 'faiiya-tech-solutions'),
  ('proj-10-yasmine-booking', 'Yasmine Artistry Booking System', 'yasmine-artistry-booking-system', 'Custom WordPress salon booking plugin with dynamic location pricing, calendar availability, slot blocking, and Paystack.', 'SaaS and Business Software', 'Completed', 'Plugin developer', 'Full-Stack WordPress Plugin Developer.', '["WordPress", "PHP", "JavaScript", "Paystack"]'::jsonb, null, true, false, 'needs_verification', 10, 'faiiya-tech-solutions'),
  ('proj-11-yt-bulk', 'YT Bulk Uploader', 'yt-bulk-uploader', 'Node.js background service managed via PM2 for bulk YouTube video uploads.', 'Automation', 'Completed', 'Backend developer', 'Backend and Automation Developer.', '["Node.js", "PM2"]'::jsonb, null, false, false, 'needs_verification', 11, null),
  ('proj-12-n8n-gmail', 'n8n Gmail AI Draft Agent', 'n8n-gmail-ai-draft-agent', 'AI-powered Gmail workflow generating brand-aligned reply drafts for human approval without auto-sending.', 'AI Solutions', 'Completed', 'Automation developer', 'Automation Workflow Builder.', '["n8n", "Gmail", "Anthropic API"]'::jsonb, null, true, false, 'needs_verification', 12, 'faiiya-tech-solutions'),
  ('proj-13-ai-cashflow', 'AI Cashflow Machine', 'ai-cashflow-machine', 'Business automation and product growth concept covering validation, research, content, sales pages, and ad workflows.', 'Product Strategy and Research', 'Concept', 'Product lead', 'Product concept and workflow planning.', '[]'::jsonb, null, false, false, 'needs_verification', 13, null),
  ('proj-14-unified-inbox', 'Unified Social Media Inbox for African SMEs', 'unified-social-media-inbox-african-smes', 'Research and product concept for unified SME customer communication with WhatsApp Business focus.', 'Product Strategy and Research', 'Research', 'Researcher', 'Research and product idea development.', '[]'::jsonb, null, false, false, 'needs_verification', 14, null),
  ('proj-15-faiiya-tech', 'Faiiya Tech Solutions', 'faiiya-tech-solutions-platform', 'Technology company providing software, web applications, AI automation, branding, marketing, and digital skills training.', 'Digital Products', 'In development', 'Founder', 'Founder and CEO.', '[]'::jsonb, null, false, false, 'needs_verification', 15, 'faiiya-tech-solutions'),
  ('proj-16-sewit-ng', 'Sewit NG Ventures', 'sewit-ng-ventures-platform', 'Fashion-tech startup connecting customers with designers and tailors.', 'Digital Products', 'Concept', 'Co-founder', 'Co-founder.', '[]'::jsonb, null, false, false, 'needs_verification', 16, 'sewit-ng-ventures'),
  ('proj-17-emily-mall', 'Emily Shopping Mall', 'emily-shopping-mall', 'E-commerce and multi-vendor marketplace serving Ekiti and western Nigeria.', 'E-commerce', 'In development', 'Founder', 'Founder and Lead Web Developer (pending confirmation).', '[]'::jsonb, 'https://emily.ng', false, false, 'needs_verification', 17, 'emily-shopping-mall'),
  ('proj-18-vesterlyn-fashion', 'Vesterlyn Fashion', 'vesterlyn-fashion', 'WooCommerce e-commerce fashion storefront.', 'E-commerce', 'Completed', 'WordPress developer', 'E-commerce Web Developer.', '["WordPress", "WooCommerce"]'::jsonb, 'https://shopvesterlyn.com', false, false, 'needs_verification', 18, null),
  ('proj-19-ebumeck', 'Ebumeck Enterprises', 'ebumeck-enterprises', 'E-commerce website with conversion-focused product landing pages.', 'E-commerce', 'Completed', 'Full-stack developer', 'Web Developer and Conversion Designer.', '["Web Development"]'::jsonb, 'https://ebumeck.com.ng', false, false, 'needs_verification', 19, null),
  ('proj-20-iftdo-africa', 'IFTDO Africa', 'iftdo-africa', 'Website for the African regional chapter of the International Federation of Training and Development Organizations.', 'Web Applications', 'Completed', 'Full-stack developer', 'Full-Stack Web Developer.', '["Web Development"]'::jsonb, 'https://iftdo.africa', true, false, 'needs_verification', 20, null),
  ('proj-21-yasmine-website', 'Yasmine Artistry Website', 'yasmine-artistry-website', 'Luxury makeup and beauty website built with WordPress and Elementor.', 'Web Applications', 'Completed', 'WordPress developer', 'Web Developer and Designer.', '["WordPress", "Elementor"]'::jsonb, null, false, false, 'needs_verification', 21, null),
  ('proj-22-fair-skies', 'Fair Skies Nigeria', 'fair-skies-nigeria', 'Aviation passenger rights education ("What the Airline Owes You") funnel, Kit email automation, and website proposal.', 'Automation', 'Proposal', 'Designer', 'Web Designer and Email Automation Builder.', '["Kit Email Automation"]'::jsonb, null, false, false, 'needs_verification', 22, null),
  ('proj-23-oluporium', 'Oluporium Academy', 'oluporium-academy', 'Online learning initiative offering digital skills education and free computer training for primary school students.', 'Digital Products', 'Concept', 'Consultant', 'Role requires verification.', '[]'::jsonb, null, false, false, 'needs_verification', 23, 'oluporium-academy'),
  ('proj-24-faiiya-effect', 'The Faiiya Effect', 'the-faiiya-effect', '60-second vertical business drama series concept designed for AI-assisted video production.', 'Creative and Digital Experiences', 'Concept', 'Creative director', 'Scriptwriter and AI Video Producer.', '[]'::jsonb, null, false, false, 'needs_verification', 24, 'faiiya-tech-solutions'),
  ('proj-25-whatsapp-ai-training', 'WhatsApp Business AI Customer Support Training', 'whatsapp-business-ai-customer-support-training', 'Training document explaining AI-assisted customer support for WhatsApp Business.', 'Creative and Digital Experiences', 'Training', 'Trainer', 'Training Content Author.', '[]'::jsonb, null, false, false, 'needs_verification', 25, 'faiiya-tech-solutions'),
  ('proj-26-ai-web-masterclass', 'AI Website Development Masterclass', 'ai-website-development-masterclass', 'Practical website development training programme covering WordPress, Elementor, HTML/CSS/JS, AI, SEO, deployment, and client delivery.', 'Creative and Digital Experiences', 'Training', 'Trainer', 'Curriculum Developer and Instructor.', '["WordPress", "Elementor", "HTML", "CSS", "JavaScript"]'::jsonb, null, false, false, 'needs_verification', 26, 'faiiya-tech-solutions'),
  ('proj-27-digital-products-seminar', 'Digital Products Seminar', 'digital-products-seminar', 'Seminar presentation on building and monetising digital products in Nigeria.', 'Creative and Digital Experiences', 'Training', 'Trainer', 'Presenter and Content Developer.', '[]'::jsonb, null, false, false, 'needs_verification', 27, null),
  ('proj-28-ai-future-carousel', 'AI and the Future of Work Carousel', 'ai-and-the-future-of-work-carousel', 'Ten-slide educational social media carousel for Instagram and LinkedIn.', 'Creative and Digital Experiences', 'Design', 'Designer', 'Content Creator, Copywriter and Designer.', '[]'::jsonb, null, false, false, 'needs_verification', 28, null),
  ('proj-29-trustedge-campaigns', 'TrustEdge Markets Campaigns', 'trustedge-markets-campaigns', 'Advertising copywriting and promotional campaign content work.', 'Creative and Digital Experiences', 'Campaign', 'Copywriter', 'Copywriter and Campaign Creator.', '[]'::jsonb, null, false, false, 'needs_verification', 29, null),
  ('proj-30-majestic-life', 'Majestic Life International Campaign', 'majestic-life-international-campaign', 'Facebook advertising and campaign content.', 'Creative and Digital Experiences', 'Campaign', 'Consultant', 'Digital Marketing Consultant and Campaign Creator.', '[]'::jsonb, null, false, false, 'needs_verification', 30, null),
  ('proj-31-1000-psalms', '1000 Psalms 7.0 Event Materials', '1000-psalms-7-0-event-materials', 'Event branding including flyer, display picture, and QR entry badge concepts (event held 29 November 2026).', 'Creative and Digital Experiences', 'Design', 'Designer', 'Graphic Designer and Creative Consultant.', '[]'::jsonb, null, false, false, 'needs_verification', 31, null),
  ('proj-32-wcccf', 'WCCCF Ado-Ekiti Programme Materials', 'wcccf-ado-ekiti-programme-materials', 'Church programme flyer and promotional design work.', 'Creative and Digital Experiences', 'Design', 'Designer', 'Graphic Designer.', '[]'::jsonb, null, false, false, 'needs_verification', 32, null),
  ('proj-33-baby-dedication', 'Baby Dedication Invitation', 'baby-dedication-invitation-joe-lyn', 'Invitation design for Mr and Mrs Ifeanyichukwu Joe-Lyn.', 'Creative and Digital Experiences', 'Design', 'Designer', 'Graphic Designer.', '[]'::jsonb, null, false, false, 'needs_verification', 33, null),
  ('proj-34-sewit-pitch', 'Sewit NG Investor Pitch Deck', 'sewit-ng-investor-pitch-deck', 'Interactive HTML/PDF investor pitch deck for Sewit NG.', 'Product Strategy and Research', 'Proposal', 'Product lead', 'Pitch Deck Author and Product Strategist.', '["HTML", "CSS"]'::jsonb, null, false, false, 'needs_verification', 34, 'sewit-ng-ventures'),
  ('proj-35-sewit-spec', 'Sewit NG Platform Specification', 'sewit-ng-platform-specification', 'Product specification for Flutter customer app, tailor dashboard, Next.js admin, AI fitting, fabric marketplace, and escrow concepts.', 'Product Strategy and Research', 'Product specification', 'Specification author', 'Product Specification Author.', '[]'::jsonb, null, false, false, 'needs_verification', 35, 'sewit-ng-ventures')
on conflict (id) do nothing;

insert into public.currently_building (id, title, description, status, related_project_id, related_venture_id, is_visible)
values
  ('cb-regflow', 'REGFLOW', 'Building a multi-tenant registration and loan application SaaS platform with tenant isolation, digital signatures, review queues, and printable A4 agreements.', 'In development', 'proj-01-regflow', 'ven-01-faiiya', true),
  ('cb-sewit', 'Sewit NG Ventures', 'Advancing fashion-tech venture positioning, product architecture, and partnership groundwork connecting customers with designers and tailors.', 'Product Strategy', 'proj-35-sewit-spec', 'ven-02-sewit', true)
on conflict (id) do nothing;

insert into public.skills (
  id, name, category, description, proficiency_label,
  related_project_slugs, display_order, is_visible
)
values
  ('sk-html', 'HTML', 'Frontend', 'Semantic document architecture and accessible markup.', null, '["interactive-ai-python-insights-timeline", "event-registration-qr-badge-dp-generator"]'::jsonb, 1, true),
  ('sk-css', 'CSS', 'Frontend', 'Responsive editorial layout systems and fluid typography.', null, '["interactive-ai-python-insights-timeline"]'::jsonb, 2, true),
  ('sk-js', 'JavaScript', 'Frontend', 'Interactive browser logic, client APIs, and DOM engineering.', null, '["yasmine-artistry-booking-system"]'::jsonb, 3, true),
  ('sk-ts', 'TypeScript', 'Frontend', 'Type-safe application architecture for scalable SaaS products.', null, '["regflow"]'::jsonb, 4, true),
  ('sk-react', 'React', 'Frontend', 'Component-driven single-page web applications and admin portals.', null, '["regflow"]'::jsonb, 5, true),
  ('sk-node', 'Node.js', 'Backend', 'Server-side JavaScript services and background automation workers.', null, '["yt-bulk-uploader"]'::jsonb, 6, true),
  ('sk-python', 'Python', 'Backend', 'Backend scripting, PDF batch processing, and web services.', null, '["vow-tv-academy-certificate-portal"]'::jsonb, 7, true),
  ('sk-flask', 'Flask', 'Backend', 'Lightweight Python web applications and document processing portals.', null, '["vow-tv-academy-certificate-portal"]'::jsonb, 8, true),
  ('sk-php', 'PHP', 'Backend', 'Custom WordPress plugin development and server-side integrations.', null, '["yasmine-artistry-booking-system", "faiiya-pay"]'::jsonb, 9, true),
  ('sk-wp', 'WordPress', 'CMS and E-commerce', 'Custom plugins, booking systems, and business web platforms.', null, '["yasmine-artistry-booking-system", "ai-business-plan-generator"]'::jsonb, 10, true),
  ('sk-woo', 'WooCommerce', 'CMS and E-commerce', 'Online retail storefronts, checkout flows, and wallet extensions.', null, '["vesterlyn-fashion", "faiiya-pay"]'::jsonb, 11, true),
  ('sk-elementor', 'Elementor', 'CMS and E-commerce', 'Custom editorial landing pages and brand websites.', null, '["yasmine-artistry-website"]'::jsonb, 12, true),
  ('sk-pg', 'PostgreSQL', 'Database and Storage', 'Relational schema design, multi-tenant isolation, and row-level security.', null, '["regflow"]'::jsonb, 13, true),
  ('sk-supabase', 'Supabase', 'Database and Storage', 'Postgres databases, authentication, storage buckets, and real-time client apps.', null, '["regflow", "vesterlyn-project-progress-portal"]'::jsonb, 14, true),
  ('sk-firebase', 'Firebase / Firestore', 'Database and Storage', 'Document-oriented data modelling and cloud product architectures.', null, '["faiiya-pledge"]'::jsonb, 15, true),
  ('sk-ai-api', 'AI API Integration', 'AI and Intelligent Systems', 'Connecting LLMs like Anthropic API into practical business workflows.', null, '["n8n-gmail-ai-draft-agent", "ai-business-plan-generator"]'::jsonb, 16, true),
  ('sk-llm-apps', 'LLM-Powered Applications', 'AI and Intelligent Systems', 'Human-in-the-loop drafting tools and structured document generation.', null, '["n8n-gmail-ai-draft-agent"]'::jsonb, 17, true),
  ('sk-ai-dev', 'AI-Assisted Development', 'AI and Intelligent Systems', 'Accelerating product prototyping, architecture, and training workflows.', null, '["ai-website-development-masterclass"]'::jsonb, 18, true),
  ('sk-ai-biz', 'AI-Powered Business Tools', 'AI and Intelligent Systems', 'Applying generative AI to customer support, planning, and operations.', null, '["whatsapp-business-ai-customer-support-training"]'::jsonb, 19, true),
  ('sk-n8n', 'n8n', 'Automation', 'Visual workflow orchestration connecting email, AI models, and business tools.', null, '["n8n-gmail-ai-draft-agent"]'::jsonb, 20, true),
  ('sk-gas', 'Google Apps Script', 'Automation', 'Automated event registration, PDF badge rendering, and email workflows.', null, '["event-registration-qr-badge-dp-generator"]'::jsonb, 21, true),
  ('sk-api', 'API Integrations', 'Automation', 'Payment gateways (Paystack, Monnify), notifications (OneSignal), and messaging.', null, '["yasmine-artistry-booking-system", "vesterlyn-project-progress-portal"]'::jsonb, 22, true),
  ('sk-workflow', 'Workflow Automation', 'Automation', 'Replacing repetitive manual processes with reliable software pipelines.', null, '["event-registration-qr-badge-dp-generator", "n8n-gmail-ai-draft-agent"]'::jsonb, 23, true),
  ('sk-github', 'GitHub', 'Deployment and Infrastructure', 'Version control, repository architecture, and CI/CD workflows.', null, '["regflow"]'::jsonb, 24, true),
  ('sk-vercel', 'Vercel', 'Deployment and Infrastructure', 'Preview environments and frontend application deployment.', null, '["regflow"]'::jsonb, 25, true),
  ('sk-cpanel', 'cPanel', 'Deployment and Infrastructure', 'Static SPA production hosting, Apache routing, and domain SSL setup.', null, '[]'::jsonb, 26, true),
  ('sk-uiux', 'UI/UX Design', 'Design and Creative', 'Product interfaces, workflow mapping, and digital brand experiences.', null, '["regflow", "ebumeck-enterprises"]'::jsonb, 27, true),
  ('sk-graphic', 'Graphic Design', 'Design and Creative', 'Event identity systems, promotional visuals, and editorial carousels.', null, '["1000-psalms-7-0-event-materials", "ai-and-the-future-of-work-carousel"]'::jsonb, 28, true),
  ('sk-video', 'Video Editing', 'Design and Creative', 'Short-form narrative production and AI-assisted video workflows.', null, '["the-faiiya-effect"]'::jsonb, 29, true),
  ('sk-content', 'Digital Content Creation', 'Design and Creative', 'Educational training materials, pitch decks, and digital campaigns.', null, '["digital-products-seminar", "sewit-ng-investor-pitch-deck"]'::jsonb, 30, true),
  ('sk-figma', 'Figma', 'Design and Creative', 'Interface wireframing, design systems, and collaborative product prototypes.', null, '["regflow"]'::jsonb, 31, true)
on conflict (id) do nothing;
