import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ProfileConfig } from '../types/portfolio';
import { submitContactInquiry } from '../utils/api';

function InstagramGlyph({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface FaqAndContactProps {
  profile: ProfileConfig;
}

const SUGGESTED_CATEGORIES = ['Gaming', 'IRL', 'Challenge', 'AI Edit', 'Shorts / Reels'];

function formatSocialLink(
  raw: string | undefined,
  baseUrl: string,
  fallbackLabel: string
): { href: string; label: string } | null {
  const val = (raw || '').trim();
  if (!val) return null;
  if (val.startsWith('http://') || val.startsWith('https://')) {
    const cleaned = val.replace(/\/+$/, '');
    const slug = cleaned.split('/').pop() || '';
    return { href: cleaned, label: slug ? `@${slug.replace(/^@/, '')}` : fallbackLabel };
  }
  const handle = val.replace(/^@/, '');
  return {
    href: `${baseUrl}/${handle}`,
    label: `@${handle}`,
  };
}

export function FaqAndContact({ profile }: FaqAndContactProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(profile.faqs[0]?.id || '');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const prefersReducedMotion = useReducedMotion();
  const instagramLink = formatSocialLink(
    profile.instagramUrl,
    'https://www.instagram.com',
    'Instagram DM'
  );
  const xLink = formatSocialLink(profile.xUrl, 'https://x.com', 'X');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      // 1. Submit directly to Formspree for instant real-time email dispatch
      const formspreePromise = fetch('https://formspree.io/f/xnpdyoby', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          service: service.trim() || 'Custom Video Editing',
          message,
        }),
      });

      // 2. Also save to local portfolio studio inquiries in parallel
      const localPromise = submitContactInquiry({
        name,
        email,
        phone,
        service: service.trim() || 'Custom Video Editing',
        message,
      }).catch((err) => console.warn('Local inquiry save notice:', err));

      const [fsRes] = await Promise.all([formspreePromise, localPromise]);
      if (!fsRes.ok) {
        const errorData = await fsRes.json().catch(() => ({}));
        throw new Error(
          errorData.error || (errorData.errors && errorData.errors[0]?.message) || 'Submission failed'
        );
      }

      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setService('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send inquiry');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* FAQ Section matching reference single-open card */}
      <section id="faq" className="mx-auto max-w-[800px] px-5 pt-4 pb-20 sm:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#eae6f3] bg-white px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6d28d9]" aria-hidden="true" />
            <span className="text-[11px] font-bold tracking-[0.05em] text-[#484358] uppercase">
              FAQ
            </span>
          </div>

          <h2 className="text-[26px] leading-tight font-extrabold tracking-[-0.02em] text-[#0e0c14] sm:text-[32px]">
            Answers to Common Questions
          </h2>
        </motion.div>

        <div className="mt-9 overflow-hidden rounded-2xl border border-[#eae6f3] bg-white shadow-[0_4px_24px_rgba(14,12,20,0.03)]">
          {profile.faqs.map((faq, idx) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className={idx > 0 ? 'border-t border-[#f0ecf8]' : undefined}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#f9f8fc]"
                >
                  <span className="text-[15px] font-semibold text-[#171422]">{faq.question}</span>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isOpen ? 'bg-[#6d28d9]/10 text-[#6d28d9]' : 'text-[#746e85]'
                    }`}
                    aria-hidden="true"
                  >
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-[14px] leading-[1.65] text-[#484358]">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Full-bleed Contact Section matching reference #FAFAFA card layout */}
      <section
        id="contact"
        className="w-full border-t border-[#eae6f3] bg-[#f9f8fc] py-18 sm:py-22"
      >
        <div className="mx-auto max-w-[640px] px-5 sm:px-8">
          <div className="text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#eae6f3] bg-white px-3.5 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6d28d9]" aria-hidden="true" />
              <span className="text-[11px] font-bold tracking-[0.05em] text-[#484358] uppercase">
                Let&apos;s Talk
              </span>
            </div>

            <h2 className="text-[28px] leading-tight font-black tracking-[-0.025em] text-[#0e0c14] uppercase sm:text-[32px]">
              Let&apos;s Create Something Great
            </h2>

            <p className="mt-2.5 text-[14px] leading-relaxed text-[#484358]">
              Tell me what style or video category you need—I edit across any format while
              specializing in Gaming, IRL, and Challenge videos.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-[#eae6f3] bg-white p-6 shadow-[0_6px_28px_rgba(14,12,20,0.04)] sm:p-8">
            {submitted ? (
              <div className="flex flex-col items-center py-8 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#6d28d9]/10 text-[#6d28d9]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#0e0c14]">Project Inquiry Saved</h3>
                <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-[#484358]">
                  Thanks for reaching out. Your project brief has been received—feel free to submit
                  another or email directly at{' '}
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-semibold text-[#6d28d9] underline underline-offset-4"
                  >
                    {profile.email}
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 cursor-pointer rounded-lg border border-[#eae6f3] px-4 py-2 text-xs font-semibold text-[#171422] transition-colors hover:bg-[#f9f8fc]"
                >
                  Send Another Brief
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-semibold tracking-[-0.01em] text-[#352f44]"
                  >
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name or channel"
                    className="w-full rounded-[10px] border border-[#dfd9ed] bg-white px-3.5 py-2.5 text-base text-[#0e0c14] transition-all outline-none placeholder:text-[#9b95ad] focus:border-[#6d28d9] focus:ring-3 focus:ring-[#6d28d9]/15 sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block text-xs font-semibold tracking-[-0.01em] text-[#352f44]"
                    >
                      Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-[10px] border border-[#dfd9ed] bg-white px-3.5 py-2.5 text-base text-[#0e0c14] transition-all outline-none placeholder:text-[#9b95ad] focus:border-[#6d28d9] focus:ring-3 focus:ring-[#6d28d9]/15 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="mb-1.5 block text-xs font-semibold tracking-[-0.01em] text-[#352f44]"
                    >
                      Phone / Discord (Optional)
                    </label>
                    <input
                      id="contact-phone"
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="@handle or number"
                      className="w-full rounded-[10px] border border-[#dfd9ed] bg-white px-3.5 py-2.5 text-base text-[#0e0c14] transition-all outline-none placeholder:text-[#9b95ad] focus:border-[#6d28d9] focus:ring-3 focus:ring-[#6d28d9]/15 sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-service"
                    className="mb-1.5 block text-xs font-semibold tracking-[-0.01em] text-[#352f44]"
                  >
                    Video Category / Style Needed *
                  </label>
                  <input
                    id="contact-service"
                    type="text"
                    required
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    placeholder="Type any category you need (e.g., Gaming, IRL, Documentary, Vlog, YouTube...)"
                    className="w-full rounded-[10px] border border-[#dfd9ed] bg-white px-3.5 py-2.5 text-base text-[#0e0c14] transition-all outline-none placeholder:text-[#9b95ad] focus:border-[#6d28d9] focus:ring-3 focus:ring-[#6d28d9]/15 sm:text-sm"
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-[#746e85]">Quick pick:</span>
                    {SUGGESTED_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setService(cat)}
                        className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                          service === cat
                            ? 'border-[#6d28d9] bg-[#6d28d9]/10 text-[#6d28d9]'
                            : 'border-[#eae6f3] bg-[#f9f8fc] text-[#484358] hover:border-[#d5cce9]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-semibold tracking-[-0.01em] text-[#352f44]"
                  >
                    Tell me about your project *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your reference vibe, footage length, deadline, and target platform..."
                    className="w-full resize-y rounded-[10px] border border-[#dfd9ed] bg-white px-3.5 py-2.5 text-base text-[#0e0c14] transition-all outline-none placeholder:text-[#9b95ad] focus:border-[#6d28d9] focus:ring-3 focus:ring-[#6d28d9]/15 sm:text-sm"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#6d28d9] px-5 py-3 text-[15px] font-semibold text-white shadow-[0_6px_18px_rgba(109,40,217,0.24)] transition-all hover:bg-[#5b21b6] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>{submitting ? 'Sending Brief...' : "Let's Work Together"}</span>
                  {!submitting && <ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#746e85]">
                  <span>{profile.turnaroundNote}</span>
                  <div className="flex flex-wrap items-center gap-3">
                    {instagramLink && (
                      <a
                        href={instagramLink.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#6d28d9] transition-colors hover:text-[#5b21b6]"
                      >
                        <InstagramGlyph className="h-3.5 w-3.5" />
                        <span>DM {instagramLink.label}</span>
                      </a>
                    )}
                    {xLink && (
                      <a
                        href={xLink.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#484358] transition-colors hover:text-[#6d28d9]"
                      >
                        <span className="font-bold">𝕏</span>
                        <span>{xLink.label}</span>
                      </a>
                    )}
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center gap-1 font-medium text-[#484358] transition-colors hover:text-[#6d28d9]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{profile.email}</span>
                    </a>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Full-width Footer with clean bottom finish */}
      <footer className="w-full border-t border-[#eae6f3] bg-white pt-12 pb-12">
        <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <img
                src="https://files.catbox.moe/fcue5i.png"
                alt={profile.brandName}
                className="h-9 w-9 shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(109,40,217,0.18)]"
              />
              <div>
                <div className="text-sm font-bold text-[#0e0c14]">{profile.brandName}</div>
                <p className="mt-0.5 text-xs text-[#746e85]">
                  {profile.role}. Visual pacing, retention, and storytelling.
                </p>
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-6 text-sm font-medium text-[#484358]" aria-label="Footer navigation">
              <a href="#top" className="transition-colors hover:text-[#0e0c14]">
                Home
              </a>
              <a href="#portfolio" className="transition-colors hover:text-[#0e0c14]">
                Portfolio
              </a>
              <a href="#capabilities" className="transition-colors hover:text-[#0e0c14]">
                Capabilities
              </a>
              <a href="#about" className="transition-colors hover:text-[#0e0c14]">
                About
              </a>
              <a href="#faq" className="transition-colors hover:text-[#0e0c14]">
                FAQ
              </a>
            </nav>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#f3f1f8] pt-6 text-xs text-[#8f89a0] sm:flex-row">
            <span>
              &copy; {new Date().getFullYear()} {profile.brandName}. All rights reserved.
            </span>
            {instagramLink || xLink ? (
              <div className="flex flex-wrap items-center gap-2.5">
                {instagramLink && (
                  <a
                    href={instagramLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#eae6f3] bg-[#f9f8fc] px-3 py-1 font-semibold text-[#171422] transition-colors hover:border-[#6d28d9] hover:text-[#6d28d9]"
                  >
                    <InstagramGlyph className="h-3.5 w-3.5 text-[#6d28d9]" />
                    <span>DM {instagramLink.label}</span>
                  </a>
                )}
                {xLink && (
                  <a
                    href={xLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#eae6f3] bg-[#f9f8fc] px-3 py-1 font-semibold text-[#171422] transition-colors hover:border-[#6d28d9] hover:text-[#6d28d9]"
                  >
                    <span className="font-bold text-[#6d28d9]">𝕏</span>
                    <span>{xLink.label}</span>
                  </a>
                )}
              </div>
            ) : (
              <span>All edits crafted for retention &amp; story.</span>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}
