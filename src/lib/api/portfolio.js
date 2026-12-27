import "server-only";
import { draftMode } from "next/headers";
import { fetchGraphQL, extractEntries } from "@/lib/utils/contentful";
import { getSite } from "@/lib/api/site";
import { getPage } from "@/lib/api/pages";
import { getCollection } from "@/lib/api/collections";
import {
  isLoggedIn,
  getUnlockedProjects,
  isProjectUnlocked,
} from "@/lib/utils/cookies";

const SUMMARY = `sys{id} name mobileName slug date client tags locked displayOrder isPlaceholder heroImage{url width height description contentType}`;
const SLUG = (slug) => "/" + slug.replace(/^\/+/, "");

export async function getPortfolioAccess(slug, preview = false) {
  const r = await fetchGraphQL(
    `{projectCollection(where:{slug:${JSON.stringify(SLUG(slug))}},preview:${preview},limit:1){items{sys{id} slug name locked isPlaceholder}}}`,
    preview,
    ["projects"],
  );
  return extractEntries(r, "projectCollection")?.[0] || null;
}

export async function getPortfolioProject(slug, preview = false) {
  const r = await fetchGraphQL(
    `{projectCollection(where:{slug:${JSON.stringify(SLUG(slug))}},preview:${preview},limit:1){items{
    sys{id} name slug client date tags locked isPlaceholder brief{json} highlights{json} role{json} closing{json}
    heroImage{url width height description contentType}
    processSlidesCollection(limit:50){items{sys{id} url width height description contentType}}
    sectionsCollection(limit:25){items{sys{id} title{json} subtitle description{json} reverseDesktopImages
      projectSectionImagesCollection(limit:10){items{sys{id} name description{json}
        desktopImage{url width height description contentType} mobileImage{url width height description contentType}}}}}
  }}}`,
    preview,
    ["projects", "projectSections"],
  );
  const project = extractEntries(r, "projectCollection")?.[0];
  if (!project || project.isPlaceholder) return null;
  const sections = project.sectionsCollection?.items?.filter(Boolean) || [];
  return {
    project: {
      ...project,
      company: `${project.client} | ${project.date?.slice(0, 4)}`,
      sectionsCollection: undefined,
    },
    sections,
  };
}

export async function getPortfolioData({ slug, collectionSlug } = {}) {
  const preview = (await draftMode()).isEnabled;
  const [response, site, infoPage, siteAccess, unlockedProjects, collection] =
    await Promise.all([
      fetchGraphQL(
        `{projectCollection(where:{slug_exists:true},preview:${preview},order:displayOrder_ASC,limit:100){items{${SUMMARY}}}}`,
        preview,
        ["projects"],
      ),
      getSite(process.env.SITE_ID),
      getPage("info", preview),
      isLoggedIn(),
      getUnlockedProjects(),
      collectionSlug ? getCollection(collectionSlug, preview) : null,
    ]);
  const projects = (extractEntries(response, "projectCollection") || [])
    .filter((p) => p?.heroImage && !p.isPlaceholder)
    .map((p) => ({
      ...p,
      mobileName: p.mobileName || p.name,
      company: `${p.client} | ${p.date?.slice(0, 4)}`,
    }));
  const seed = slug
    ? projects.find((p) => p.slug === SLUG(slug))
    : projects.find((p) => !p.locked);
  if (!seed || (seed.locked && !(await isProjectUnlocked(seed.slug))))
    return null;
  const selection = await getPortfolioProject(seed.slug, preview);
  if (!selection) return null;
  return {
    ...selection,
    siteTitle: site.title,
    projects,
    info: infoPage?.sectionsCollection?.items?.[0],
    collection: collection
      ? {
          ...collection,
          companyName: collection.name
            .replace(/^(Hi|Hello|Welcome)\s+/i, "")
            .replace(/(?:\s+folks)?!$/, ""),
        }
      : null,
    access: { siteAccess, unlockedProjects },
    footerLinks: (site.footerLinksCollection?.items || [])
      .filter(Boolean)
      .map((l) => ({ label: l.label, href: l.to || l.asset?.url })),
  };
}
