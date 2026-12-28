import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Send } from 'lucide-react';
import { submitContactMessage } from '../lib/firestoreService';
import type { ProfileData, SiteSettings, SocialLinkItem } from '../types';
import { isValidSafeUrl, validateContactForm } from '../utils/portfolioLogic';

interface Props {
  settings: SiteSettings;
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  onOpenAdmin: () => void;
}

export const ContactSection: React.FC<Props> = ({
  settings,
  profile,
  socialLinks,
  onOpenAdmin,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSent(false);

    const validation = validateContactForm({ name, email, subject, message });
    if (!validation.valid) {
      setErrors(validation.errors as Record<string, string>);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, subject, message });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setSubmitError(
        'Could not send your message right now. Please try again or reach out directly via email.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative scroll-mt-28 pt-24 md:pt-32 pb-12 px-5 md:px-10 bg-[#0D1429] text-white rounded-t-[44px] sm:rounded-t-[64px] overflow-hidden mt-10"
    >
      {/* Organic Background Glow */}
      <div
        aria-hidden="true"
        className="organic-blob pointer-events-none absolute -top-28 right-[-8%] w-[520px] h-[520px] opacity-40"
        style={{
          background:
            'radial-gradient(circle, rgba(36,80,255,0.55) 0%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="organic-blob-alt pointer-events-none absolute bottom-10 -left-24 w-[420px] h-[420px] opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(240,78,69,0.5) 0%, transparent 74%)',
        }}
      />

      <div className="relative z-10 max-w-[1380px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 pb-20 border-b border-white/15">
          {/* Headline & Soft Links */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="font-editorial italic text-2xl text-[#98B2FF] mb-3">
                Collaborations &amp; Commissions
              </p>
              <h2
                className="font-display font-extrabold text-white tracking-[-0.04em] leading-[0.95]"
                style={{ fontSize: 'clamp(2.4rem, 5vw, 4.75rem)', textWrap: 'balance' }}
              >
                {settings.contactHeadline}
              </h2>
              <p className="mt-6 text-base text-slate-300 leading-relaxed max-w-lg">
                {settings.contactSubtext}
              </p>
            </div>

            <div className="mt-12 space-y-2.5">
              {socialLinks
                .filter((link) => isValidSafeUrl(link.url, true))
                .map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                    className="group px-5 py-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-between gap-4 transition-colors"
                  >
                    <div>
                      <span className="font-display text-lg font-bold text-white">
                        {link.label}
                      </span>
                      {link.handle && (
                        <span className="ml-3 text-xs text-slate-300">
                          {link.handle}
                        </span>
                      )}
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="w-4 h-4 text-slate-300 group-hover:text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
                    />
                  </a>
                ))}
              {profile.whatsapp && (
                <a
                  href={`https://wa.me/${profile.whatsapp.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group px-5 py-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-between gap-4 transition-colors"
                >
                  <div>
                    <span className="font-display text-lg font-bold text-white">
                      WhatsApp Direct
                    </span>
                    <span className="ml-3 text-xs text-slate-300">
                      {profile.whatsapp}
                    </span>
                  </div>
                  <ArrowUpRight aria-hidden="true" className="w-4 h-4 text-slate-300 shrink-0" />
                </a>
              )}
            </div>
          </div>

          {/* Soft Rounded White Contact Card */}
          <div className="lg:col-span-6 lg:pl-6">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-[36px] bg-white text-[#0D1429] p-7 sm:p-10 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.45)] space-y-5"
            >
              <h3 className="font-display text-2xl font-bold text-[#0D1429]">
                Send a message
              </h3>

              {sent && (
                <div
                  role="status"
                  className="p-4 rounded-2xl bg-[#E6ECFF] flex items-start gap-3 text-sm text-[#0D1429]"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#2450FF] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Message received</p>
                    <p className="text-xs text-[#4E5970] mt-0.5">
                      Thank you for reaching out to SHOFELA. Your inquiry has been saved to the studio inbox.
                    </p>
                  </div>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="p-4 rounded-2xl bg-[#FDECEA] text-sm text-[#B42318]"
                >
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#4E5970] mb-1.5">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-2xl bg-[#F2F4F8] text-[#0D1429] placeholder:text-[#4E5970]/60 text-sm focus:bg-white focus:ring-2 focus:ring-[#2450FF]/40 focus:outline-none transition-all"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-[#F04E45]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#4E5970] mb-1.5">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-2xl bg-[#F2F4F8] text-[#0D1429] placeholder:text-[#4E5970]/60 text-sm focus:bg-white focus:ring-2 focus:ring-[#2450FF]/40 focus:outline-none transition-all"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#F04E45]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-medium text-[#4E5970] mb-1.5">
                  Project type or subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Visual identity, poster series, motion reel..."
                  className="w-full px-4 py-3 rounded-2xl bg-[#F2F4F8] text-[#0D1429] placeholder:text-[#4E5970]/60 text-sm focus:bg-white focus:ring-2 focus:ring-[#2450FF]/40 focus:outline-none transition-all"
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-[#F04E45]">{errors.subject}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#4E5970] mb-1.5">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your creative brief, timeline, and goals."
                  className="w-full px-4 py-3 rounded-2xl bg-[#F2F4F8] text-[#0D1429] placeholder:text-[#4E5970]/60 text-sm focus:bg-white focus:ring-2 focus:ring-[#2450FF]/40 focus:outline-none resize-y transition-all"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-[#F04E45]">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[#2450FF] hover:bg-[#0D1429] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Minimal Footer */}
        <footer className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} SHOFELA. All creative works reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#home" className="hover:text-white transition-colors">
              Back to top
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Studio Admin
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
};
