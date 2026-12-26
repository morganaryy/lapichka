import { PawPrint } from "lucide-react";

export default function AuthShell({ image, imageAlt, quote, quoteAuthor, children }) {
  return (
    <div className="container-page py-10 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2.5rem] border border-cream-200 bg-white shadow-[var(--shadow-soft)] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="px-6 py-8 sm:px-10 sm:py-12">{children}</div>

        <div className="relative hidden min-h-[580px] lg:block">
          <img src={image} alt={imageAlt} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900 via-forest-900/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10 text-cream-50">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cream-50/15 ring-1 ring-white/20 backdrop-blur">
              <PawPrint className="h-5 w-5" />
            </span>
            <p className="mt-4 font-display text-3xl font-semibold leading-snug">“{quote}”</p>
            <p className="mt-3 text-sm text-forest-100/80">{quoteAuthor}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
