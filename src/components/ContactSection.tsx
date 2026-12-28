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
      className="relative scroll-mt-16 pt-24 md:pt-32 pb-12 px-5 md:px-10 bg-[#0B1224] border-t border-white/10"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 pb-20 border-b border-white/15">
          {/* Headline & Channels */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="font-editorial italic text-xl text-[#4D74FF] mb-3">
                Get in Touch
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

            <div className="mt-12 border-t border-white/15">
              {socialLinks
                .filter((link) => isValidSafeUrl(link.url, true))
                .map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                    className="group py-4 border-b border-white/15 flex items-center justify-between gap-4 hover:px-2 transition-all"
                  >
                    <div>
                      <span className="font-display text-lg font-bold text-white group-hover:text-[#4D74FF] transition-colors">
                        {link.label}
                      </span>
                      {link.handle && (
                        <span className="ml-3 text-xs text-slate-400">
                          {link.handle}
                        </span>
                      )}
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors shrink-0"
                    />
                  </a>
                ))}
              {profile.whatsapp && (
                <a
                  href={`https://wa.me/${profile.whatsapp.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group py-4 border-b border-white/15 flex items-center justify-between gap-4 hover:px-2 transition-all"
                >
                  <div>
                    <span className="font-display text-lg font-bold text-white group-hover:text-[#4D74FF] transition-colors">
                      WhatsApp Direct
                    </span>
                    <span className="ml-3 text-xs text-slate-400">
                      {profile.whatsapp}
                    </span>
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors shrink-0"
                  />
                </a>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-6 lg:pl-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-white/15 bg-[#06070B] p-6 sm:p-8 md:p-10 space-y-6"
            >
              <h3 className="font-display text-xl font-bold text-white">
                Send a message
              </h3>

              {sent && (
                <div
                  role="status"
                  className="p-4 border border-[#2E5BFF]/50 bg-[#2E5BFF]/10 flex items-start gap-3 text-sm text-white"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#4D74FF] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Message received</p>
                    <p className="text-xs text-slate-300 mt-1">
                      Thank you for reaching out to SHOFELA. Your inquiry has been saved to the studio inbox.
                    </p>
                  </div>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="p-4 border border-[#FF4D4D]/50 bg-[#FF4D4D]/10 text-sm text-red-200"
                >
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs text-slate-300 mb-2">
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
                    className="w-full px-4 py-3 bg-[#0B1224] border border-white/15 text-white placeholder:text-slate-500 text-sm focus:border-[#2E5BFF] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-[#FF6B57]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs text-slate-300 mb-2">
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
                    className="w-full px-4 py-3 bg-[#0B1224] border border-white/15 text-white placeholder:text-slate-500 text-sm focus:border-[#2E5BFF] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#FF6B57]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs text-slate-300 mb-2">
                  Project type or subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Visual identity, poster series, motion reel..."
                  className="w-full px-4 py-3 bg-[#0B1224] border border-white/15 text-white placeholder:text-slate-500 text-sm focus:border-[#2E5BFF] focus:outline-none"
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-[#FF6B57]">{errors.subject}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs text-slate-300 mb-2">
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
                  className="w-full px-4 py-3 bg-[#0B1224] border border-white/15 text-white placeholder:text-slate-500 text-sm focus:border-[#2E5BFF] focus:outline-none resize-y"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-[#FF6B57]">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-[#2E5BFF] hover:bg-[#4D74FF] disabled:opacity-60 text-white text-sm font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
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
