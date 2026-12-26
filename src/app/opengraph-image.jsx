import { ImageResponse } from "next/og";

import { getPage } from "@/lib/api/pages";

// Route segment config
export const runtime = "nodejs";

export const size = {
  width: 800,
  height: 800,
};

export const contentType = "image/png";

export default async function OpenGraphImage({ params }) {
  const page = await getPage("info");
  const lockup = page?.sectionsCollection?.items[0];
  const isVideo =
    lockup.image.contentType?.startsWith("video/") ||
    /\.(mp4|webm|mov)(?:$|[?#])/i.test(lockup.image.url);

  return new ImageResponse(
    isVideo ? (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          background: "white",
          color: "black",
          fontSize: 64,
        }}
      >
        Camden Foley Design
      </div>
    ) : (
      <img
        src={lockup.image.url}
        alt="Camden Foley portfolio"
        width={size.width}
        height={size.height}
        style={{
          objectFit: "cover",
        }}
      />
    ),
    {
      ...size,
    },
  );
}
