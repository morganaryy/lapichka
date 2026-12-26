import { useEffect, useState } from "react";
import { PawPrint } from "lucide-react";

export default function PetImage({ src, alt, className = "", ...props }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-forest-100 via-cream-100 to-clay-100 text-forest-500 ${className}`}
        role="img"
        aria-label={alt}
      >
        <PawPrint className="h-8 w-8 opacity-60" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
      {...props}
    />
  );
}
