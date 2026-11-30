import type { CreatorPublicationArtworkData } from '#/lib/creator-publication-preview';

export default function CreatorPublicationArtwork({
  preview,
  title,
}: {
  preview: CreatorPublicationArtworkData;
  title?: string;
}) {
  if ('savedImage' in preview) {
    return (
      <div className="aspect-[4/3] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={preview.savedImage}
          alt={title ?? 'Saved 3D design'}
          className="size-full object-contain"
        />
      </div>
    );
  }
  const material = preview.texture ? `url("${preview.texture}")` : undefined;
  return (
    <div
      className="day:bg-[#eee8dd] @container/art relative aspect-[4/3] overflow-hidden bg-[#1d1915]"
      aria-hidden="true"
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div
          className="relative bg-[#77675e] bg-cover bg-center"
          style={{
            aspectRatio: preview.ratio,
            width: `min(74cqw, ${Math.min(0.49 * preview.ratio, 0.74) * 100}cqw)`,
            backgroundImage: material,
            mask: preview.shape
              ? `url("${preview.shape}") center / 100% 100% no-repeat`
              : undefined,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/15 to-black/25" />
          {preview.motifs.map((motif, index) => (
            <span
              key={index}
              className="absolute w-max"
              style={{
                left: `${motif.x}%`,
                top: `${motif.y}%`,
                height: `${motif.height}%`,
                backgroundColor: motif.color,
                mask: `url("${motif.path}") center / 100% 100% no-repeat`,
                transform: `translate(-50%, -50%) rotate(${motif.rotation}rad) scale(${motif.flipX ? -1 : 1}, ${motif.flipY ? -1 : 1})`,
              }}
            >
              {/* The catalog SVG supplies its intrinsic aspect ratio to the mask. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={motif.path}
                alt=""
                className="block h-full w-auto max-w-none opacity-0"
              />
            </span>
          ))}
        </div>
        {preview.base && (
          <div
            className="h-[7%] w-[78%] bg-[#584e46] bg-cover bg-center shadow-xl"
            style={{ backgroundImage: material }}
          />
        )}
      </div>
    </div>
  );
}
