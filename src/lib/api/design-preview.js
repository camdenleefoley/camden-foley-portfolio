import {
  fetchGraphQL,
  extractEntries,
  getCollectionIds,
} from "@/lib/utils/contentful";
import { getProject } from "@/lib/api/projects";
import { getSite } from "@/lib/api/site";
import { getPage } from "@/lib/api/pages";
import workDesign from "@/lib/work-design.json";

export async function getDesignProject(slug) {
  const design = workDesign.find(
    (item) =>
      item.slug === `/${slug.replace(/^\/+/, "")}` && !item.isPlaceholder,
  );
  if (!design) return null;
  // One author-review request, keeping password/session fields excluded.
  const result = await fetchGraphQL(
    `query { projectCollection(where:{slug:${JSON.stringify(design.slug)}},preview:true,limit:1){items{
      sys{id} name slug client date tags brief{json} highlights{json} role{json} closing{json}
      heroImage{url width height description contentType}
      processSlidesCollection(limit:50){items{sys{id} url width height description contentType}}
      sectionsCollection(limit:25){items{sys{id} title{json} subtitle description{json} reverseDesktopImages
        projectSectionImagesCollection(limit:10){items{sys{id} name description{json}
          desktopImage{url width height description contentType} mobileImage{url width height description contentType}
        }}
      }}
    }}}`,
    true,
  );
  const project = extractEntries(result, "projectCollection")?.[0];
  if (!project) return null;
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

// Only the isolated design-review route reads drafts. The live routes keep using
// the Delivery API and the existing password/session checks.
export async function getFitbitPreview() {
  const [project, workResponse, site, infoPage, collectionResponse] =
    await Promise.all([
      getProject("ndd-x-fitbit_fitness-trackers", true),
      fetchGraphQL(
        `query { projectCollection(preview: true, limit: 100) { items { sys { id } name mobileName slug date client tags locked heroImage { url width height description contentType } } } }`,
        true,
      ),
      getSite(process.env.SITE_ID),
      getPage("info", true),
      fetchGraphQL(
        `query { collectionCollection(where:{slug:"/amazon"},preview:true,limit:1){items{sys{id} name description slug heroImage{url width height description contentType} projectsCollection(limit:10){items{sys{id}}}}}}`,
        true,
      ),
    ]);
  if (!project || project.locked)
    throw new Error("Public Fitbit draft unavailable");
  const ids = getCollectionIds(project.sectionsCollection);
  const response = await fetchGraphQL(
    `query {
    projectSectionCollection(where: {sys: {id_in: ${JSON.stringify(ids)}}}, preview: true, limit: 25) {
      items { sys { id } title { json } subtitle description { json } reverseDesktopImages
        projectSectionImagesCollection(limit: 10) { items { sys { id } name description { json }
          desktopImage { url width height description contentType }
          mobileImage { url width height description contentType }
        } }
      }
    }
  }`,
    true,
  );
  const sections = extractEntries(response, "projectSectionCollection");
  if (!sections || sections.length !== ids.length)
    throw new Error("Fitbit sections unavailable");
  // Only summary fields are requested; draft bodies and passwords are not exposed.
  const projects = extractEntries(workResponse, "projectCollection") || [];
  const cards = workDesign.map((design) => {
    const card = projects.find((p) => p?.slug === design.slug);
    if (!card?.heroImage) throw new Error("Work preview thumbnail unavailable");
    return {
      ...card,
      name: card.name,
      mobileName: card.mobileName || card.name,
      company: `${card.client} | ${card.date?.slice(0, 4)}`,
      tags: card.tags,
      isPlaceholder: design.isPlaceholder,
    };
  });
  return {
    info: infoPage?.sectionsCollection?.items?.[0],
    collection: extractEntries(collectionResponse, "collectionCollection")?.[0],
    project: {
      sys: project.sys,
      slug: project.slug,
      name: project.name,
      client: project.client,
      date: project.date,
      tags: project.tags,
      heroImage: project.heroImage,
      brief: project.brief,
      highlights: project.highlights,
      role: project.role,
      closing: project.closing,
      processSlidesCollection: project.processSlidesCollection,
    },
    projects: cards,
    footerLinks: site.footerLinksCollection.items.map((link) => ({
      label: link.label,
      href: link.to || link.asset?.url,
    })),
    sections: ids.map((id) => sections.find((s) => s.sys.id === id)),
  };
}
