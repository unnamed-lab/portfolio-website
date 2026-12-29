import { GithubIcon, Linkedin02Icon, NewTwitterIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { profile } from "@/content/profile";
import { cn } from "@/lib/cn";

const socials = [
  ["GitHub", profile.socials.github, GithubIcon],
  ["LinkedIn", profile.socials.linkedin, Linkedin02Icon],
  ["X", profile.socials.x, NewTwitterIcon],
] as const;

export default function SocialLinks({ className }: {className?: string}): React.JSX.Element {
  return <ul className={cn("flex items-center", className)}>
    {socials.map(([label, href, icon]) => (
      <li key={href}><a href={href} aria-label={label} className="grid size-11 place-items-center hover:text-forest">
        <HugeiconsIcon icon={icon} size={19} aria-hidden />
      </a></li>
    ))}
  </ul>;
}
