import Image from "next/image";
import Link from "next/link";
import { pageContainerStyles } from "@/components/layout/pageContainer";
import { SearchField } from "@/components/ui/SearchField";
import { routes, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="border-b border-neutral-200 bg-neutral-0">
      <div
        className={cn(
          pageContainerStyles,
          "flex min-h-24 flex-wrap items-center gap-x-18 gap-y-4 py-4",
        )}
      >
        <Link href={routes.home} className="shrink-0">
          <Image
            src="/images/brand/release-prism-logo.svg"
            alt={siteConfig.name}
            width={1014.45}
            height={215.97}
            preload
            className="h-12 w-auto"
          />
        </Link>

        <nav aria-label="Main" className="flex items-center gap-8">
          {siteConfig.navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xl font-semibold hover:text-blue-700"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form role="search" action={routes.search} className="sm:ml-auto">
          <SearchField
            label="Search artifacts"
            placeholder="search..."
            size="compact"
            className="w-46"
          />
        </form>
      </div>
    </header>
  );
}
