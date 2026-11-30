'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import CreatorAvatar from '#/components/designs/CreatorAvatar';
import { creatorProfileHref } from '#/lib/design-creators';
import { creatorReportFrequencies } from '#/lib/creator-report-schedule';
import { saveCreatorProfile, type CreatorProfileResult } from './actions';
import {
  countryOptions,
  inscriptionLanguageOptions,
  suggestInscriptionLanguage,
  styleOptions,
} from './profile-options';

const inputClass =
  'block w-full rounded border border-white/20 bg-white/5 px-3 py-2 day:border-[#d4c8b8] day:bg-white';
const selectClass = `${inputClass} min-h-11 scheme-dark day:scheme-light`;

function ProfileChoiceList({
  name,
  label,
  placeholder,
  options,
  value,
  onChange,
}: {
  name: string;
  label: string;
  placeholder: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const selected = [
    ...new Set(
      value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];

  return (
    <div className="space-y-1.5">
      <label className="block space-y-1.5">
        <span>{label}</span>
        <select
          className={selectClass}
          value=""
          onChange={(event) => {
            if (event.target.value)
              onChange([...selected, event.target.value].join(', '));
          }}
        >
          <option value="">{placeholder}</option>
          {options
            .filter((option) => !selected.includes(option))
            .map((option) => (
              <option key={option}>{option}</option>
            ))}
        </select>
      </label>
      {selected.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={label}>
          {selected.map((item) => (
            <li key={item}>
              <input type="hidden" name={name} value={item} />
              <button
                type="button"
                aria-label={`Remove ${item}`}
                className="day:border-[#d4c8b8] inline-flex min-h-9 items-center gap-2 rounded-full border border-white/20 px-3 text-sm"
                onClick={() =>
                  onChange(
                    selected.filter((choice) => choice !== item).join(', '),
                  )
                }
              >
                {item} <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function CreatorProfileForm({
  profile,
}: {
  profile?: CreatorProfileResult['profile'];
}) {
  const [result, action, pending] = useActionState(saveCreatorProfile, {});
  const saved = result.profile ?? profile;
  const [automaticLanguage, setAutomaticLanguage] = useState(false);
  const [draft, setDraft] = useState(
    result.draft ??
      saved ?? {
        slug: '',
        displayName: '',
        country: '',
        languages: '',
        specialties: '',
        bio: '',
        published: false,
        reportFrequency: 'off',
      },
  );

  function selectCountry(country: string) {
    if (draft.languages && !automaticLanguage) {
      setDraft({ ...draft, country });
      return;
    }

    const languages = suggestInscriptionLanguage(country);
    setDraft({ ...draft, country, languages });
    setAutomaticLanguage(Boolean(languages));
  }

  return (
    <form
      action={action}
      className="mt-8 space-y-5"
      aria-label="Creator profile"
    >
      {saved && (
        <p className="border-l-2 border-[#b1883d] pl-3 text-sm">
          Creator profile ·{' '}
          {saved.published ? (
            <Link
              className="underline underline-offset-4"
              href={creatorProfileHref(saved.slug)}
            >
              View public profile
            </Link>
          ) : (
            'Draft'
          )}
        </p>
      )}
      <label className="block space-y-1.5">
        <span>Profile address</span>
        <span className="day:text-stone-600 block text-sm text-stone-300">
          Choose a permanent address using letters, numbers and hyphens.
        </span>
        <input
          className={inputClass}
          name="slug"
          value={saved?.slug ?? draft.slug}
          onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
          readOnly={Boolean(saved)}
          required
          minLength={3}
          maxLength={60}
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          placeholder="your-studio"
        />
      </label>
      <label className="block space-y-1.5">
        <span>Public name</span>
        <input
          className={inputClass}
          name="displayName"
          value={draft.displayName}
          onChange={(event) =>
            setDraft({ ...draft, displayName: event.target.value })
          }
          required
          minLength={2}
          maxLength={80}
        />
      </label>
      <div className="space-y-2">
        {saved?.avatar && <CreatorAvatar src={saved.avatar} size={48} />}
        <label className="block space-y-1.5">
          <span>Creator avatar</span>
          <span className="day:text-stone-600 block text-sm text-stone-300">
            JPEG, PNG or WebP, up to 750 KB.
          </span>
          <input
            className={inputClass}
            type="file"
            name="avatar"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.setCustomValidity(
                file && file.size > 750 * 1024
                  ? 'Choose an avatar under 750 KB.'
                  : '',
              );
            }}
          />
        </label>
        {saved?.avatar && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="removeAvatar"
              className="accent-[#b1883d]"
            />
            Remove current avatar
          </label>
        )}
      </div>
      <label className="block space-y-1.5">
        <span>Country or region</span>
        <select
          className={selectClass}
          name="country"
          value={draft.country}
          onChange={(event) => selectCountry(event.target.value)}
        >
          <option value="">Select a country or region</option>
          {draft.country && !countryOptions.includes(draft.country) && (
            <option>{draft.country}</option>
          )}
          {countryOptions.map((country) => (
            <option key={country}>{country}</option>
          ))}
        </select>
      </label>
      <ProfileChoiceList
        name="languages"
        label="Inscription languages"
        placeholder="Add a language"
        options={inscriptionLanguageOptions}
        value={draft.languages}
        onChange={(languages) => {
          setAutomaticLanguage(false);
          setDraft({ ...draft, languages });
        }}
      />
      <ProfileChoiceList
        name="specialties"
        label="Styles and traditions"
        placeholder="Add a style or tradition"
        options={styleOptions}
        value={draft.specialties}
        onChange={(specialties) => setDraft({ ...draft, specialties })}
      />
      <label className="block space-y-1.5">
        <span>About your work</span>
        <textarea
          className={inputClass}
          name="bio"
          rows={4}
          maxLength={800}
          value={draft.bio}
          onChange={(event) => setDraft({ ...draft, bio: event.target.value })}
        />
      </label>
      <label className="flex items-start gap-2">
        <input
          className="mt-1.5 accent-[#b1883d]"
          type="checkbox"
          name="published"
          checked={draft.published}
          onChange={(event) =>
            setDraft({ ...draft, published: event.target.checked })
          }
        />
        <span>Publish my creator profile in the design gallery</span>
      </label>
      <label id="report-settings" className="block space-y-1.5">
        <span>Design activity emails</span>
        <span
          id="report-frequency-help"
          className="day:text-stone-600 block text-sm text-stone-300"
        >
          Get views, configurator uses and paid orders at your account email.
          Reports are sent when your designs have activity.
        </span>
        <select
          name="reportFrequency"
          className={selectClass}
          aria-describedby="report-frequency-help"
          value={draft.reportFrequency}
          onChange={(event) => {
            const frequency = creatorReportFrequencies.find(
              (value) => value === event.target.value,
            );
            if (frequency) setDraft({ ...draft, reportFrequency: frequency });
          }}
        >
          <option value="off">Off</option>
          <option value="weekly">Weekly (recommended)</option>
          <option value="daily">Daily</option>
        </select>
      </label>
      {result.error && (
        <p role="alert" className="day:text-red-800 text-red-300">
          {result.error}
        </p>
      )}
      {result.profile && <p role="status">Creator profile saved.</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-[#cfac6c] px-5 py-2.5 font-semibold text-[#181410] disabled:opacity-60"
      >
        {pending ? 'Saving…' : 'Save creator profile'}
      </button>
    </form>
  );
}
