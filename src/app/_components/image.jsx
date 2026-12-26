import { forwardRef } from "react";
import Image from "@/app/_components/project-media";

const ImageComponent = forwardRef(function ImageComponent(
  {
    imageUrl,
    ratio = 4 / 3,
    className,
    alt,
    id,
    width,
    height,
    imageClassName,
  },
  ref,
) {
  return (
    <div
      id={id}
      className={className}
      ref={ref}
      style={{
        width: "100%",
        position: "relative",
        paddingTop: `${ratio * 100}%`,
      }}
    >
      <Image
        src={imageUrl}
        controls={false}
        width={width}
        height={height}
        sizes="(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 33vw"
        style={{
          width: "100%",
          height: "100%",
          position: "absolute",
          top: 0,
          left: 0,
          objectFit: "cover",
        }}
        className={imageClassName}
        alt={alt || " "}
      />
    </div>
  );
});

export default ImageComponent;
