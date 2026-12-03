import fs from "node:fs";
import path from "node:path";
import Image from "next/image";

/** Server component: shows /public/images/<file> if it exists, otherwise a labelled placeholder. */
export function Photo({ file, alt, className = "", priority = false }:
  { file: string; alt: string; className?: string; priority?: boolean }) {
  const exists = fs.existsSync(path.join(process.cwd(), "public", "images", file));
  return (
    <div className={`relative overflow-hidden bg-wash ${className}`}>
      {exists ? (
        <Image src={`/images/${file}`} alt={alt} fill priority={priority}
          sizes="(min-width:768px) 40vw, 100vw" className="object-cover grayscale" />
      ) : (
        <div className="absolute inset-0 grid place-items-center border border-dashed border-ink/30 p-4 text-center">
          <p className="text-sm text-mute">Add your photo<br /><code className="text-ink">public/images/{file}</code></p>
        </div>
      )}
    </div>
  );
}
