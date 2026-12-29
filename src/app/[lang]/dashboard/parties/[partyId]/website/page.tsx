import type { Metadata } from "next";

import { PartyHeader } from "@/components/dashboard/party-header";
import { CopyButton, WhatsAppLink } from "@/components/share";
import { SiteEditor } from "@/components/sites/site-editor";
import { button } from "@/components/ui";
import { I18nProvider } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { getMessages } from "@/i18n/messages";
import { getI18n } from "@/i18n/server";
import { requirePartyPage } from "@/lib/auth/require";
import { absoluteUrl } from "@/lib/env";
import { setSitePublishedAction } from "@/lib/sites/actions";
import { ensureSite } from "@/lib/sites/queries";
import { siteThemes } from "@/lib/sites/themes";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.site.title };
}

export default async function WebsitePage({
  params,
}: PageProps<"/[lang]/dashboard/parties/[partyId]/website">) {
  const { party, locale, t } = await requirePartyPage(params);
  const site = await ensureSite(party);

  const path = localePath(party.locale, `/e/${site.slug}`);
  const url = absoluteUrl(path);
  const guestCopy = getMessages(party.locale).site;
  const shareText = fmt(site.passcode ? guestCopy.whatsappPass : guestCopy.whatsapp, {
    event: party.name,
    url,
    passcode: site.passcode ?? "",
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <PartyHeader party={party} title={t.site.title}>
        {t.site.intro}
      </PartyHeader>

      <section className="mt-8 rounded-card bg-brand-primary p-6 text-white">
        <h2 className="text-2xl">
          {site.isPublished ? t.site.statusLive : t.site.statusOff}
        </h2>
        {site.isPublished ? (
          <>
            <p className="mt-2 break-all text-white/85">{url}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <WhatsAppLink text={shareText} />
              <CopyButton prominent value={url} />
            </div>
          </>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <form action={setSitePublishedAction}>
            <input type="hidden" name="partyId" value={party.id} />
            <input
              type="hidden"
              name="publish"
              value={site.isPublished ? "false" : "true"}
            />
            <button
              type="submit"
              className={
                site.isPublished
                  ? "min-h-10 cursor-pointer text-sm text-white/85 underline underline-offset-4"
                  : button.accent
              }
            >
              {site.isPublished ? t.site.unpublish : t.site.publish}
            </button>
          </form>
          <a
            href={path}
            target="_blank"
            className="inline-flex min-h-10 items-center text-sm text-white/85 underline underline-offset-4"
          >
            {site.isPublished ? t.site.view : t.site.preview}
          </a>
        </div>
      </section>

      <div className="mt-8">
        <I18nProvider locale={locale} messages={{ site: t.site }}>
          <SiteEditor
            partyId={party.id}
            slug={site.slug}
            passcode={site.passcode ?? ""}
            theme={site.theme}
            themes={[...siteThemes]}
            content={site.content}
          />
        </I18nProvider>
      </div>
    </main>
  );
}
