import { Select } from '../../ui/Select'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LANGUAGES, setLanguage } from '../../i18n'
import { Icon } from '../../ui/icons'
import { FlagStripe } from '../../ui/layout'
import logo from '../../assets/kenon-logo.png'

/** Two-column public layout: institutional panel on the left, form on the right. */
export function AuthLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { t, i18n } = useTranslation()
  return (
    <div className="flex min-h-screen flex-wrap">
      <section className="flex flex-[1_1_420px] flex-col bg-brand text-white">
        <FlagStripe className="h-1.5" />
        <div className="flex flex-1 flex-col gap-4 p-8 lg:px-16 lg:py-14">
          <div className="flex items-center gap-3.5">
            <div className="flex size-13 items-center justify-center rounded-full border-[1.5px] border-dashed border-brand-faint text-center text-[10px] leading-3 text-brand-muted" aria-hidden="true">{t('auth.crest')}</div>
            <p className="text-[13px] leading-4.5 text-brand-muted">{t('app.republic')}<br />{t('app.ministry')}</p>
          </div>
          <img src={logo} alt="KÉ NON — Sistema Nacional de Informação da Proteção Social" className="mt-6 w-40 max-w-full lg:mt-10 lg:w-70" />
          <ul className="mt-6 hidden list-none flex-col gap-3.5 p-0 text-[15px] text-brand-muted lg:mt-10 lg:flex">
            {(['auth.bullet1', 'auth.bullet2', 'auth.bullet3'] as const).map((k) => (
              <li key={k} className="flex items-center gap-3 before:size-2 before:shrink-0 before:rounded-full before:bg-flag-yellow before:content-['']">{t(k)}</li>
            ))}
          </ul>
          <p className="mt-auto pt-6 text-xs text-brand-faint">{t('auth.restricted')}</p>
        </div>
      </section>
      <section className="flex flex-[1_1_420px] flex-col bg-subtle">
        <div className="flex justify-end px-4 sm:px-8 py-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-ink-2">
            <Icon name="globe" />
            <span className="sr-only">{t('common.language')}</span>
            <Select className="h-9 rounded-md border border-line-input bg-white px-2 font-semibold" value={i18n.language} onChange={(e) => setLanguage(e.target.value)}>
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
            </Select>
          </label>
        </div>
        <div className="flex flex-1 items-center justify-center px-4 sm:px-8 pt-6 pb-14">
          <div className="flex w-full max-w-105 flex-col gap-5">{children}</div>
        </div>
        <p className="px-8 pb-6 text-center text-xs text-muted-2">{t('auth.support')}</p>
      </section>
    </div>
  )
}

export function AuthHeading({ title, lead }: Readonly<{ title: ReactNode; lead?: ReactNode }>) {
  return (
    <div>
      <h1 className="text-[34px] leading-10.5 font-bold">{title}</h1>
      {lead && <p className="mt-2 text-base text-muted">{lead}</p>}
    </div>
  )
}
