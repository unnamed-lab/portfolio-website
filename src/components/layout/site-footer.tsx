import { ArrowUp02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import SocialLinks from "@/components/ui/social-links";
import { profile } from "@/content/profile";

export default function SiteFooter(): React.JSX.Element {
  return <footer className="border-t border-rule">
    <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-x-2 px-5 py-2 text-xs md:px-10 md:text-sm">
      <small className="text-xs text-muted">© {new Date().getFullYear()} <span className="hidden sm:inline">{profile.name}</span><span className="sm:hidden">{profile.nickname}</span></small>
      <SocialLinks />
      <a href="#top" aria-label="Back to top" className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 hover:underline"><span className="hidden sm:inline">Back to top</span><HugeiconsIcon icon={ArrowUp02Icon} size={18} aria-hidden /></a>
    </div>
  </footer>;
}
