import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

import { getProject } from "@/lib/api/projects";

// Route segment config
export const runtime = "nodejs";

export const size = {
  width: 600,
  height: 800,
};

export const contentType = "image/png";

export default async function OpenGraphImage({ params }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project?.heroImage) notFound();
  const { heroImage } = project;
  const isVideo =
    heroImage.contentType?.startsWith("video/") ||
    /\.(mp4|webm|mov)(?:$|[?#])/i.test(heroImage.url);

  return new ImageResponse(
    isVideo ? (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 48,
          width: "100%",
          height: "100%",
          background: "white",
          color: "black",
          fontSize: 48,
        }}
      >
        <div style={{ fontSize: 24, marginBottom: 24 }}>
          Camden Foley Design
        </div>
        {project.name}
      </div>
    ) : (
      <img
        src={heroImage.url}
        alt={heroImage.description || project.name}
        width={size.width}
        height={size.height}
        style={{
          objectFit: "contain",
        }}
      />
    ),
    {
      ...size,
    },
  );
}
