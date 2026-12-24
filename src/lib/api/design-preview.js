import {
  fetchGraphQL,
  extractEntries,
  getCollectionIds,
} from "@/lib/utils/contentful";
import { getProject, getAllProjects } from "@/lib/api/projects";

// Only the isolated design-review route reads drafts. The live routes keep using
// the Delivery API and the existing password/session checks.
export async function getFitbitPreview() {
  const [project, projects] = await Promise.all([
    getProject("ndd-x-fitbit_fitness-trackers", true),
    getAllProjects(100, false),
  ]);
  if (!project || project.locked)
    throw new Error("Public Fitbit draft unavailable");
  const ids = getCollectionIds(project.sectionsCollection);
  const response = await fetchGraphQL(
    `query {
    projectSectionCollection(where: {sys: {id_in: ${JSON.stringify(ids)}}}, preview: true, limit: 25) {
      items { sys { id } title { json } subtitle description { json } reverseDesktopImages
        projectSectionImagesCollection(limit: 10) { items { sys { id } name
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
  // Never serialize the passwordsCollection returned by the existing API.
  const cards = projects
    .filter(Boolean)
    .map(
      ({
        sys,
        name,
        mobileName,
        slug,
        date,
        client,
        tags,
        locked,
        heroImage,
      }) => ({
        sys,
        name,
        mobileName,
        slug,
        date,
        client,
        tags,
        locked,
        heroImage,
      }),
    );
  return {
    project: {
      sys: project.sys,
      name: project.name,
      client: project.client,
      date: project.date,
      tags: project.tags,
      heroImage: project.heroImage,
      brief: project.brief,
      highlights: project.highlights,
      role: project.role,
      closing: project.closing,
    },
    projects: cards,
    sections: ids.map((id) => sections.find((s) => s.sys.id === id)),
  };
}
