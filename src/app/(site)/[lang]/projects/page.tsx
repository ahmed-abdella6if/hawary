import { notFound } from "next/navigation";
import { isLocale, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getContactInfo, getPageContent, getProjectCategories, getProjects } from "@/lib/data";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { ProjectCard } from "@/components/site/cards";
import { ProjectFilter } from "@/components/site/ProjectFilter";
import { ButtonLink, EmptyState, Leaf } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";
import { waLink } from "@/lib/phone";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = (await getPageContent("projects"))["projects.hero"];
  return pageMetadata({ locale: lang, path: "/projects", title: getDictionary(lang).nav.projects, description: pick(d, "description", lang) });
}

export default async function ProjectsPage({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [c, cats, projects, contact] = await Promise.all([getPageContent("projects"), getProjectCategories(), getProjects(), getContactInfo()]);
  const d = c["projects.hero"];

  return (
    <>
      <PageHero locale={lang} eyebrow={pick(d, "eyebrow", lang)} title={pick(d, "title", lang)} description={pick(d, "description", lang)} image={projects[0]?.cover_image_url || projects[0]?.images?.[0]} art="contracting" crumbs={[{ label: dict.nav.projects }]} />
      <section className="section-y bg-paper">
        <div className="container-x">
          {projects.length ? (
            <ProjectFilter
              allLabel={dict.common.all}
              categories={cats.map((x) => ({ id: x.id, label: pick(x, "name", lang), count: projects.filter((p) => p.category_id === x.id).length }))}
              items={projects.map((p, i) => ({ id: p.id, categoryId: p.category_id, node: <ProjectCard p={p} locale={lang} index={i} /> }))}
            />
          ) : (
            <>
              <ul className="flex flex-wrap gap-2">
                {cats.map((x) => (
                  <li key={x.id} className="flex items-center gap-2 rounded-[18px] border border-line bg-white px-4 py-2 text-sm text-navy-800">
                    <Leaf className="h-3 w-2.5" /> {pick(x, "name", lang)}
                  </li>
                ))}
              </ul>
              <div className="mt-10">
                <EmptyState title={dict.common.emptyProjects} action={<ButtonLink href={`/${lang}/contact`}>{dict.common.contactUs}</ButtonLink>} />
              </div>
            </>
          )}
        </div>
      </section>
      <CtaBand locale={lang} title={lang === "ar" ? "مشروعك القادم يبدأ بمحادثة" : "Your next project starts with a conversation"} description={dict.footer.about} ctaLabel={dict.common.contactUs} ctaHref="/contact" phone={contact.phones[0]} whatsapp={waLink(contact.whatsapp)} />
    </>
  );
}
