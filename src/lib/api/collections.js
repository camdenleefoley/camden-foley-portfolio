import { fetchGraphQL, extractEntries } from "@/lib/utils/contentful";

export const getCollectionCompanyName = (name = "") =>
  name.replace(/^(Hi|Hello|Welcome)\s+/i, "").replace(/(?:\s+folks)?!$/, "");

const COLLECTION_GRAPHQL_FIELDS = `
    sys {
        id
    }
    name
    description
    slug
    heroImage {
        url
        width
        height
        description
        contentType
    }
    projectsCollection (limit: 20) {
        items {
            sys {
                id
            }
            name   
        }
    }
`;

export async function getCollection(slug, isDraftMode = false) {
  const query = `query {
        collectionCollection(where:{slug: ${JSON.stringify("/" + slug.replace(/^\/+/, ""))}}, limit: 1, preview: ${
          isDraftMode ? "true" : "false"
        }) {
          items {
            ${COLLECTION_GRAPHQL_FIELDS}
          }
        }
      }`;
  const collection = await fetchGraphQL(query, isDraftMode, ["collections"]);
  return extractEntries(collection, "collectionCollection")[0];
}
