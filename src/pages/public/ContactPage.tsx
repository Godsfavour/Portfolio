import { ArrowUpRight, Check, Copy, Send } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { Reveal } from '../../components/ui/Reveal';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { sanitizeExternalUrl } from '../../lib/utils';

const ENQUIRY_CATEGORIES = [
  'Digital Product / SaaS Development',
  'Web Application or Platform',
  'AI Solutions & Workflow Automation',
  'Venture Collaboration / Partnership',
  'Training / Speaking / Advisory',
  'General Enquiry',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactPage() {
  const { data, sendContactMessage } = usePortfolio();
  const { profile, socialLinks } = data;

  useDocumentMeta({
    title: 'Contact — Godsfavour Innocent',
    description:
      'Connect with Godsfavour Innocent for digital product development, full-stack engineering, AI automation, or venture collaboration.',
    path: '/contact',
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [enquiryCategory, setEnquiryCategory] = useState(ENQUIRY_CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const lastSubmitAt = useRef<number>(0);

  const whatsappDigits = profile.phone.replace(/[^\d]/g, '');
  const visibleSocials = socialLinks
    .filter((s) => s.is_visible && sanitizeExternalUrl(s.url))
    .sort((a, b) => a.display_order - b.display_order);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Spam honeypot check
    if (honeypot.trim().length > 0) {
      setSubmitted(true);
      return;
    }

    // Cooldown check (10 seconds between submissions)
    if (Date.now() - lastSubmitAt.current < 10_000) {
      setError('Please wait a few seconds before sending another enquiry.');
      return;
    }

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please add a brief subject for your enquiry.');
      return;
    }
    if (message.trim().length < 15) {
      setError('Please share a little more detail about your project or idea (at least 15 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await sendContactMessage({
        name,
        email,
        subject,
        enquiry_category: enquiryCategory,
        message,
      });
      lastSubmitAt.current = Date.now();
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. You can also reach out directly by email or WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-24 lg:pt-36 lg:pb-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Left Editorial Contact Details */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="font-mono text-xs text-[#FFC766]">Contact</p>
              <h1 className="text-display-section mt-4 font-editorial font-semibold text-white">
                Have an idea worth building?
              </h1>
              <p className="mt-5 text-sm leading-relaxed text-[#A9B8CC] sm:text-base">
                Whether you are looking to build a digital product, develop a business platform, explore AI-powered solutions or collaborate on an idea, I would love to hear about it.
              </p>

              <div className="mt-10 space-y-6 border-t border-white/10 pt-8">
                <div>
                  <p className="font-mono text-[11px] text-[#A9B8CC]">Email</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-base font-medium text-white transition-colors hover:text-[#FFC766]"
                    >
                      {profile.email}
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyEmail()}
                      className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1 text-xs text-[#A9B8CC] transition-colors hover:border-[#FFA619]/60 hover:text-white"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#FFC766]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {whatsappDigits ? (
                  <div>
                    <p className="font-mono text-[11px] text-[#A9B8CC]">WhatsApp</p>
                    <a
                      href={`https://wa.me/${whatsappDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-2 text-base font-medium text-white transition-colors hover:text-[#FFC766]"
                    >
                      <span>{profile.phone}</span>
                      <ArrowUpRight className="h-4 w-4 opacity-70" aria-hidden="true" />
                    </a>
                  </div>
                ) : null}

                <div>
                  <p className="font-mono text-[11px] text-[#A9B8CC]">Profiles</p>
                  <div className="mt-2 flex flex-wrap items-center gap-6">
                    {visibleSocials.map((link) => {
                      const safe = sanitizeExternalUrl(link.url);
                      if (!safe) return null;
                      return (
                        <a
                          key={link.id}
                          href={safe}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-white transition-colors hover:text-[#FFC766]"
                        >
                          <span>{link.platform}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[11px] text-[#A9B8CC]">Location</p>
                  <p className="mt-1.5 text-sm text-white">{profile.location}</p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7">
            <Reveal delay={0.08}>
              <div className="border border-white/12 bg-[#061425] p-7 sm:p-10 lg:p-12">
                {submitted ? (
                  <div className="py-10">
                    <p className="font-mono text-xs text-[#FFC766]">Message Received</p>
                    <h2 className="mt-3 font-editorial text-3xl font-semibold text-white">
                      Thank you for reaching out.
                    </h2>
                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#A9B8CC]">
                      Your enquiry has been recorded. I review messages directly and will follow up using the email address you provided.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-8 border border-white/20 px-5 py-2.5 text-xs font-medium text-white hover:border-[#FFA619] hover:text-[#FFC766]"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
                    {/* Honeypot anti-spam field */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="company-website">Website</label>
                      <input
                        id="company-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-[#A9B8CC]"
                        >
                          Full Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          maxLength={120}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className="mt-2 w-full border border-white/14 bg-[#040F1C] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#FFA619]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-[#A9B8CC]"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          maxLength={160}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-2 w-full border border-white/14 bg-[#040F1C] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#FFA619]"
                        />
                      </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-category"
                          className="block text-xs font-medium text-[#A9B8CC]"
                        >
                          Enquiry Category
                        </label>
                        <select
                          id="contact-category"
                          value={enquiryCategory}
                          onChange={(e) => setEnquiryCategory(e.target.value)}
                          className="mt-2 w-full border border-white/14 bg-[#040F1C] px-4 py-3 text-sm text-white focus:border-[#FFA619]"
                        >
                          {ENQUIRY_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-subject"
                          className="block text-xs font-medium text-[#A9B8CC]"
                        >
                          Subject
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          required
                          maxLength={160}
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="Brief topic or project title"
                          className="mt-2 w-full border border-white/14 bg-[#040F1C] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#FFA619]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-[#A9B8CC]"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={6}
                        required
                        maxLength={3000}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell me about what you are building, your goals, timeline, or how we might collaborate..."
                        className="mt-2 w-full resize-y border border-white/14 bg-[#040F1C] px-4 py-3 text-sm leading-relaxed text-white placeholder:text-white/30 focus:border-[#FFA619]"
                      />
                    </div>

                    {error ? (
                      <div
                        role="alert"
                        className="border border-red-400/40 bg-red-950/35 px-4 py-3 text-xs text-red-200"
                      >
                        {error}
                      </div>
                    ) : null}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2.5 bg-[#FFA619] px-7 py-3.5 text-sm font-semibold text-[#040F1C] transition-colors hover:bg-[#FFC766] disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}
