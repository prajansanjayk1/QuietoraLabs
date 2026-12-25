import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function JoinWaitlist() {
  return (
    <section id="early-access" className="bg-[#f6fafe]">
      <div className="container-q flex flex-col items-center pb-10 pt-28 text-center md:pt-44">
        <h2 className="max-w-4xl text-[2.6rem] font-semibold leading-none text-navy md:text-[clamp(4rem,7.5vw,8rem)]">
          Get it before everyone else.
        </h2>
        <p className="mt-7 max-w-xl text-lg md:text-xl leading-relaxed text-muted-foreground">
          The waiting list has a few questions about your laptop and your distractions. They take
          about two minutes, and they decide who gets the first builds.
        </p>
        <Button asChild size="lg" className="mt-9">
          <Link to="/waitlist">Join the waiting list</Link>
        </Button>
      </div>
    </section>
  );
}
