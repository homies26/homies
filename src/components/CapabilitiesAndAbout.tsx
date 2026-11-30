import { Check } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { ProfileConfig } from '../types/portfolio';

interface CapabilitiesAndAboutProps {
  profile: ProfileConfig;
}

export function CapabilitiesAndAbout({ profile }: CapabilitiesAndAboutProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      {/* Specialties & Workflow Section */}
      <section
        id="capabilities"
        className="border-y border-[#eae6f3] bg-[#f9f8fc] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-12"
          >
            {/* Left column: Specialties */}
            <div className="md:col-span-6">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#eae6f3] bg-white px-3.5 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6d28d9]" aria-hidden="true" />
                <span className="text-[11px] font-bold tracking-[0.05em] text-[#484358] uppercase">
                  Editing Specialties
                </span>
              </div>

              <h2 className="text-[26px] leading-tight font-extrabold tracking-[-0.025em] text-[#0e0c14] sm:text-[30px]">
                Built for Pace, Hook &amp; Narrative
              </h2>

              <p className="mt-3 max-w-[52ch] text-[14px] leading-[1.65] text-[#484358]">
                I can edit across any video style or format you bring, with dedicated depth in the
                core specialties below.
              </p>

              <ul className="mt-6 space-y-2.5">
                {profile.specialties.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 rounded-xl border border-[#eae6f3] bg-white px-4 py-3 text-[14px] font-semibold text-[#171422] shadow-[0_1px_3px_rgba(14,12,20,0.03)]"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#6d28d9]/10 text-[#6d28d9]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right column: Craft & Supporting Workflow */}
            <div className="flex flex-col justify-between md:col-span-6">
              <div className="rounded-2xl border border-[#eae6f3] bg-white p-6 shadow-[0_4px_24px_rgba(14,12,20,0.03)] sm:p-8">
                <span className="text-[11px] font-bold tracking-[0.06em] text-[#6d28d9] uppercase">
                  Storytelling &amp; Production Workflow
                </span>

                <h3 className="mt-2.5 text-xl font-extrabold tracking-tight text-[#0e0c14]">
                  More Than Cutting Clips Together
                </h3>

                <p className="mt-3 text-[14px] leading-[1.65] text-[#484358]">
                  Strong edits start before the timeline—shaping the premise, hook structure,
                  sound pacing, and visual transitions so audiences stay invested from second one.
                </p>

                <div className="mt-6 space-y-4 border-t border-[#f0ecf8] pt-6">
                  {profile.skills.map((skill) => (
                    <div key={skill} className="flex items-start gap-3">
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#6d28d9]"
                        aria-hidden="true"
                      />
                      <span className="text-[14px] leading-relaxed font-medium text-[#171422]">
                        {skill}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-xl border border-[#eae6f3] bg-[#f9f8fc] px-4 py-3.5">
                  <p className="text-xs leading-relaxed font-medium text-[#484358]">
                    {profile.aiToolsNote}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About Me Section (mirrors reference 340px 1fr split) */}
      <section id="about" className="mx-auto max-w-[1040px] px-5 py-16 sm:px-8 sm:py-20">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 items-center gap-8 md:grid-cols-[320px_1fr] md:gap-12"
        >
          {/* Shape-matched logo cutout (no enclosing border box) */}
          <div className="mx-auto flex w-full max-w-[320px] items-center justify-center">
            <img
              src={profile.portraitUrl}
              alt={`${profile.brandName} — ${profile.role}`}
              className="aspect-square w-full max-w-[300px] object-contain drop-shadow-[0_18px_36px_rgba(109,40,217,0.20)]"
              loading="lazy"
            />
          </div>

          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#eae6f3] bg-white px-3.5 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6d28d9]" aria-hidden="true" />
              <span className="text-[11px] font-bold tracking-[0.05em] text-[#484358] uppercase">
                About Me
              </span>
            </div>

            <h2 className="text-[26px] leading-[1.25] font-extrabold tracking-[-0.02em] text-[#0e0c14]">
              {profile.aboutHeading}
            </h2>

            <div className="mt-4 max-w-[62ch] space-y-3.5 text-[14px] leading-[1.65] text-[#484358]">
              {profile.aboutParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {/* Verified experience stat only — zero fabricated client metrics */}
            <div className="mt-7 flex flex-wrap gap-8 border-t border-[#f0ecf8] pt-6">
              <div>
                <div className="text-[28px] leading-none font-extrabold tracking-[-0.02em] text-[#0e0c14]">
                  {profile.experienceYears}
                </div>
                <div className="mt-1.5 text-xs font-medium text-[#746e85]">
                  Years Video Editing Experience
                </div>
              </div>
              <div>
                <div className="text-[28px] leading-none font-extrabold tracking-[-0.02em] text-[#6d28d9]">
                  Story-First
                </div>
                <div className="mt-1.5 text-xs font-medium text-[#746e85]">
                  Pacing, Narrative &amp; Retention Focus
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </>
  );
}
