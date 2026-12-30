import CopyEmailButton from "@/components/ui/copy-email-button";
import Reveal from "@/components/motion/reveal";
import { profile } from "@/content/profile";

export default function ContactSection(): React.JSX.Element {
  return <section id="contact" className="mx-auto flex max-w-[1360px] scroll-mt-20 flex-wrap items-center gap-x-10 gap-y-3 px-5 py-12 md:px-10 md:py-16">
    <Reveal className="mr-auto"><h2 data-title className="font-display text-4xl md:text-5xl">Let&apos;s talk.</h2></Reveal>
    <a href={`mailto:${profile.email}`} className="flex min-h-11 min-w-0 items-center text-lg text-forest underline decoration-forest/40 underline-offset-4 [overflow-wrap:anywhere] hover:decoration-forest md:text-xl">{profile.email}</a>
    <CopyEmailButton email={profile.email} />
  </section>;
}
