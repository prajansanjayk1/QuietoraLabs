import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { WINDOWS } from "@/lib/nirata-offer";

/** The last thing on a Nirata page before the footer. */
export function DownloadBand() {
  return (
    <section className="bg-background py-6 md:py-10">
      <div className="relative mx-2 overflow-hidden rounded-[2rem] bg-[#07131f] text-white md:mx-4 md:rounded-[2.5rem]">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 right-[-10rem] size-[38rem] rounded-full bg-mint/20 blur-[110px]"
        />
        <div className="container-q relative grid gap-10 py-20 md:py-28 lg:grid-cols-[7fr_5fr] lg:items-end">
          <div>
            <h2 className="text-[2.6rem] font-semibold leading-none md:text-[clamp(4rem,7vw,7rem)]">
              Ready when you are.
            </h2>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 md:text-xl">
              Nirata {WINDOWS.version} for Windows 10 and 11. The Linux version is being built, and
              the first builds go to the waiting list.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Button asChild size="lg" variant="mint" className="h-14 text-base">
              <Link to="/download">Download for Windows</Link>
            </Button>
            <Button asChild size="lg" variant="outline-light" className="h-14 text-base">
              <Link to="/waitlist">Join the waiting list</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
