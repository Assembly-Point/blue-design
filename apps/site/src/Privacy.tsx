/**
 * Privacy.tsx: the /privacy page, what Blue Design stores, what it sends to other services and how to stop it.
 *
 * Where it lives: apps/site/src, the /privacy route in router.tsx. Linked from the footer, the menu and /about.
 * Problem: the site counts visits and searches with Google Analytics, so visitors must be able to read about it.
 * What it does: one section per place data goes (analytics, device, account, content, other services).
 * Gotcha: the text must stay true. catalog.privacy.ts lists the files each sentence describes.
 */
import { Button } from '@blue-design/ui';
import { useNavigate } from '@tanstack/react-router';
import { ChartNoAxesColumn, Cloud, MonitorSmartphone, Share2, ShieldCheck } from 'lucide-react';
import { type ReactNode, useId } from 'react';
import { usePrivacyT } from './catalog.privacy';

function Section({
  title,
  Icon,
  children,
}: {
  title: string;
  Icon: typeof Cloud;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="m-0 mb-2 flex items-center gap-2 text-xl font-semibold">
        <Icon className="size-5 shrink-0 text-acc" aria-hidden />
        {title}
      </h2>
      <div className="flex flex-col items-start gap-3 [&>p]:m-0">{children}</div>
    </section>
  );
}

export function Privacy() {
  const t = usePrivacyT();
  const navigate = useNavigate();
  return (
    <article className="max-w-[48rem]">
      <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
        {t('Site.Privacy.Title')}
      </h1>
      <p className="m-0 mb-7 text-[1.0625rem] text-mute">{t('Site.Privacy.Description')}</p>
      <div className="flex flex-col gap-8">
        <Section title={t('Site.Privacy.Analytics.Title')} Icon={ChartNoAxesColumn}>
          <p>{t('Site.Privacy.Analytics.Visits')}</p>
          <p>{t('Site.Privacy.Analytics.Searches')}</p>
          <p>{t('Site.Privacy.Analytics.Ads')}</p>
          <p>{t('Site.Privacy.Analytics.Stop')}</p>
        </Section>
        <Section title={t('Site.Privacy.Device.Title')} Icon={MonitorSmartphone}>
          <p>{t('Site.Privacy.Device.Settings')}</p>
        </Section>
        <Section title={t('Site.Privacy.Account.Title')} Icon={ShieldCheck}>
          <p>{t('Site.Privacy.Account.Kept')}</p>
          <p>{t('Site.Privacy.Account.Delete')}</p>
          <Button
            variant="ghost"
            icon={<ShieldCheck size={14} aria-hidden />}
            onClick={() =>
              void navigate({ to: '/demo/settings', search: { settings: 'security' } as never })
            }
          >
            {t('Site.Privacy.Account.Action')}
          </Button>
        </Section>
        <Section title={t('Site.Privacy.Content.Title')} Icon={Share2}>
          <p>{t('Site.Privacy.Content.Votes')}</p>
          <p>{t('Site.Privacy.Content.Shares')}</p>
        </Section>
        <Section title={t('Site.Privacy.Others.Title')} Icon={Cloud}>
          <p>{t('Site.Privacy.Others.Cloudflare')}</p>
          <p>{t('Site.Privacy.Others.Anthropic')}</p>
        </Section>
      </div>
    </article>
  );
}
