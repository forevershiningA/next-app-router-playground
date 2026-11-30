import Image from 'next/image';

export default function CreatorAvatar({
  src,
  size,
}: {
  src: string;
  size: number;
}) {
  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      unoptimized
      className="day:bg-[#f3e9da] day:ring-black/10 shrink-0 rounded-full bg-[#29241e] object-contain ring-1 ring-white/15 ring-inset"
      style={{ width: size, height: size }}
    />
  );
}
