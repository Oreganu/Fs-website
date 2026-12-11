import { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Clock, ExternalLink, Instagram } from 'lucide-react';
import type { TranslationBundle } from '../data/translations';
import type { InquiryGroup, InquiryType, Language, SiteSettings } from '../types/club';
import { submitPublicInquiry } from '../services/firestoreService';
import { notifyNewInquiryEmail } from '../services/mailService';
import {
  type InquiryValidationErrors,
  normalizeInstagramLink,
  validateInquiryForm,
} from '../utils/clubLogic';

interface JoinAndContactSectionProps {
  t: TranslationBundle['join'];
  language: Language;
  settings: SiteSettings;
  preselectedGroup: InquiryGroup;
  preselectedType: InquiryType;
}

const GROUP_OPTIONS: InquiryGroup[] = ['children', 'youth', 'adults', 'tambura', 'general'];

export function JoinAndContactSection({
  t,
  language,
  settings,
  preselectedGroup,
  preselectedType,
}: JoinAndContactSectionProps) {
  const [formType, setFormType] = useState<InquiryType>(preselectedType);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [group, setGroup] = useState<InquiryGroup>(preselectedGroup);
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    setGroup(preselectedGroup);
  }, [preselectedGroup]);

  useEffect(() => {
    setFormType(preselectedType);
  }, [preselectedType]);

  const scheduleText =
    language === 'de'
      ? settings.rehearsalScheduleDe
      : language === 'hr'
        ? settings.rehearsalScheduleHr
        : settings.rehearsalScheduleEn;

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${settings.address}, ${settings.city}`,
  )}`;
  const instagram = normalizeInstagramLink(settings.instagramUrl ?? '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateInquiryForm({
      type: formType,
      name,
      email,
      phone,
      group,
      preferredDate,
      message,
      language,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const inquiryId = await submitPublicInquiry(validation.sanitized);
      void notifyNewInquiryEmail({
        inquiryId,
        ...validation.sanitized,
        clubName: settings.clubName || 'FA Fra Filip Grabovac',
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setPreferredDate('');
      setMessage('');
    } catch {
      setSubmitError(t.errorBanner);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-6 space-y-10">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B24] dark:text-[#E0525C]">
            {t.sectionKicker}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] [text-wrap:balance]">
            {t.title}
          </h2>
          <p className="text-sm sm:text-base text-[#5C554E] dark:text-[#B5ACA3]">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Interactive Form Panel (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-6 sm:p-8 space-y-6">
            <div
              role="tablist"
              aria-label={t.title}
              className="grid grid-cols-1 sm:grid-cols-2 gap-1 p-1 bg-[#F1EDE6] dark:bg-[#25211D] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={formType === 'trial'}
                onClick={() => {
                  setFormType('trial');
                  setSubmitted(false);
                }}
                className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  formType === 'trial'
                    ? 'bg-white dark:bg-[#1D1A17] text-[#9E1B24] dark:text-[#E0525C] shadow-xs'
                    : 'text-[#5C554E] dark:text-[#B5ACA3] hover:text-[#1A1816] dark:hover:text-[#F5F1EB]'
                }`}
              >
                {t.tabTrial}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={formType === 'contact'}
                onClick={() => {
                  setFormType('contact');
                  setSubmitted(false);
                }}
                className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  formType === 'contact'
                    ? 'bg-white dark:bg-[#1D1A17] text-[#9E1B24] dark:text-[#E0525C] shadow-xs'
                    : 'text-[#5C554E] dark:text-[#B5ACA3] hover:text-[#1A1816] dark:hover:text-[#F5F1EB]'
                }`}
              >
                {t.tabContact}
              </button>
            </div>

            {submitted ? (
              <div
                role="status"
                className="p-6 bg-[#FAF8F5] dark:bg-[#25211D] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-6 h-6 text-[#14532D] dark:text-[#6EE7B7] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-2xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                      {t.successTitle}
                    </h3>
                    <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed">
                      {t.successBody}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#9E1B24] dark:text-[#E0525C] bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:border-[#9E1B24] dark:hover:border-[#E0525C] transition-colors cursor-pointer"
                >
                  {t.newRequest}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {submitError && (
                  <div
                    role="alert"
                    className="p-3.5 text-sm text-[#9E1B24] dark:text-[#FCA5A5] bg-[#9E1B24]/5 dark:bg-[#9E1B24]/20 border border-[#9E1B24]/30 dark:border-[#E0525C]/40 rounded-lg"
                  >
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="inq-name"
                      className="block text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]"
                    >
                      {t.nameLabel} *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] dark:bg-[#141210] text-[#1A1816] dark:text-[#F5F1EB] placeholder:text-[#5C554E]/60 dark:placeholder:text-[#B5ACA3]/60 border border-[#E4DDD3] dark:border-[#332D27] rounded-lg focus:outline-none focus:border-[#9E1B24] dark:focus:border-[#E0525C]"
                    />
                    {errors.name && (
                      <p className="text-xs text-[#9E1B24] dark:text-[#FCA5A5]" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="inq-email"
                      className="block text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]"
                    >
                      {t.emailLabel} *
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] dark:bg-[#141210] text-[#1A1816] dark:text-[#F5F1EB] placeholder:text-[#5C554E]/60 dark:placeholder:text-[#B5ACA3]/60 border border-[#E4DDD3] dark:border-[#332D27] rounded-lg focus:outline-none focus:border-[#9E1B24] dark:focus:border-[#E0525C]"
                    />
                    {errors.email && (
                      <p className="text-xs text-[#9E1B24] dark:text-[#FCA5A5]" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="inq-phone"
                      className="block text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]"
                    >
                      {t.phoneLabel}
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] dark:bg-[#141210] text-[#1A1816] dark:text-[#F5F1EB] placeholder:text-[#5C554E]/60 dark:placeholder:text-[#B5ACA3]/60 border border-[#E4DDD3] dark:border-[#332D27] rounded-lg focus:outline-none focus:border-[#9E1B24] dark:focus:border-[#E0525C]"
                    />
                    {errors.phone && (
                      <p className="text-xs text-[#9E1B24] dark:text-[#FCA5A5]" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="inq-group"
                      className="block text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]"
                    >
                      {t.groupLabel}
                    </label>
                    <select
                      id="inq-group"
                      value={group}
                      onChange={(e) => setGroup(e.target.value as InquiryGroup)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] dark:bg-[#141210] text-[#1A1816] dark:text-[#F5F1EB] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg focus:outline-none focus:border-[#9E1B24] dark:focus:border-[#E0525C]"
                    >
                      {GROUP_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {t.groups[opt]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="inq-date"
                    className="block text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]"
                  >
                    {t.dateLabel}
                  </label>
                  <input
                    id="inq-date"
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] dark:bg-[#141210] text-[#1A1816] dark:text-[#F5F1EB] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg focus:outline-none focus:border-[#9E1B24] dark:focus:border-[#E0525C] tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="inq-message"
                    className="block text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]"
                  >
                    {formType === 'trial' ? t.messageLabelTrial : t.messageLabelContact} *
                  </label>
                  <textarea
                    id="inq-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      formType === 'trial' ? t.messagePlaceholderTrial : t.messagePlaceholderContact
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] dark:bg-[#141210] text-[#1A1816] dark:text-[#F5F1EB] placeholder:text-[#5C554E]/60 dark:placeholder:text-[#B5ACA3]/60 border border-[#E4DDD3] dark:border-[#332D27] rounded-lg focus:outline-none focus:border-[#9E1B24] dark:focus:border-[#E0525C]"
                  />
                  {errors.message && (
                    <p className="text-xs text-[#9E1B24] dark:text-[#FCA5A5]" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? t.submitting
                    : formType === 'trial'
                      ? t.submitTrial
                      : t.submitContact}
                </button>
              </form>
            )}
          </div>

          {/* Location & Club Details Card (5 cols) */}
          <div className="lg:col-span-5 bg-[#F1EDE6]/70 dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-6 sm:p-8 space-y-6">
            <h3 className="font-serif text-2xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
              {t.locationCardTitle}
            </h3>

            <dl className="space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin
                  className="w-4 h-4 text-[#9E1B24] dark:text-[#E0525C] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3]">
                    {t.addressLabel}
                  </dt>
                  <dd className="mt-1 font-medium text-[#1A1816] dark:text-[#F5F1EB]">
                    {settings.address}
                  </dd>
                  <dd className="text-[#5C554E] dark:text-[#B5ACA3]">{settings.city}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="w-4 h-4 text-[#9E1B24] dark:text-[#E0525C] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3]">
                    {t.rehearsalLabel}
                  </dt>
                  <dd className="mt-1 text-[#1A1816] dark:text-[#F5F1EB] leading-relaxed tabular-nums">
                    {scheduleText}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="w-4 h-4 text-[#9E1B24] dark:text-[#E0525C] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3]">
                    {t.emailCardLabel}
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${settings.email}`}
                      className="font-medium text-[#9E1B24] dark:text-[#E0525C] hover:underline"
                    >
                      {settings.email}
                    </a>
                  </dd>
                </div>
              </div>

              {settings.phone && (
                <div className="flex items-start gap-3">
                  <Phone
                    className="w-4 h-4 text-[#9E1B24] dark:text-[#E0525C] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3]">
                      {t.phoneCardLabel}
                    </dt>
                    <dd className="mt-1 font-medium text-[#1A1816] dark:text-[#F5F1EB] tabular-nums">
                      {settings.phone}
                    </dd>
                  </div>
                </div>
              )}

              {instagram.url && (
                <div className="flex items-start gap-3">
                  <Instagram
                    className="w-4 h-4 text-[#9E1B24] dark:text-[#E0525C] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3]">
                      {t.instagramCardLabel}
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={instagram.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-[#9E1B24] dark:text-[#E0525C] hover:underline break-all"
                      >
                        <span>{instagram.handle}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                </div>
              )}
            </dl>

            <div className="pt-2 border-t border-[#E4DDD3] dark:border-[#332D27]">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E1B24] dark:text-[#E0525C] hover:underline"
              >
                <span>{t.openMaps}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
