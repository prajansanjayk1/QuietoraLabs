import { Link } from "@tanstack/react-router";
import { Rows, WideScene } from "@/components/nirata/sections";
import { AppImage, AppWindow } from "@/components/site/AppImage";
import { ProductList } from "@/components/site/ProductList";
import { Button } from "@/components/ui/button";
import { PORTFOLIO } from "@/lib/portfolio";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL, WHATSAPP_URL } from "@/lib/seo";

export const companyMeta = [
  "Quietora Labs: software that knows when to leave you alone",
  "Quietora Labs is a small software company in India. We make Nirata, a Windows app that closes distracting sites and apps while you work or study.",
] as const;

const link = "font-medium text-ocean underline decoration-1 underline-offset-4 hover:decoration-2";

export function CompanyHome() {
  return (
    <>
      <section className="container-q pb-14 pt-16 md:pb-20 md:pt-28">
        <h1 className="max-w-5xl text-[2.9rem] font-semibold leading-[0.98] text-navy sm:text-6xl lg:text-[6.2rem]">
          Software that knows when to leave you alone.
        </h1>
        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[1fr_auto] lg:items-end">
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
            Quietora Labs is a small software company in India. Our first app is Nirata, for
            Windows. It closes the sites and apps that eat your day, for as long as you tell it to.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Button asChild size="lg">
              <Link to="/nirata">See Nirata</Link>
            </Button>
            <Link to="/waitlist" className={link}>
              Join the waiting list
            </Link>
          </div>
        </div>
      </section>

      <WideScene
        name="world-forest"
        eager
        alt="Nirata in full screen: a forest with a small tree in blossom and a focus timer"
        caption="A focus session in Nirata. The small tree on the left grows while you work."
      />

      <section className="container-q py-24 md:py-40">
        <div className="max-w-4xl space-y-8 font-display text-2xl leading-snug tracking-tight text-navy md:text-[2.4rem] md:leading-[1.22]">
          <p>
            You open the laptop to study at seven. At half past eight you close it, and nothing is
            done. You weren&apos;t lazy. You were up against some of the best-paid engineers in the
            world, and their job is to keep you there a little longer.
          </p>
          <p className="text-muted-foreground">We wanted something on your side of the screen.</p>
        </div>
        <p className="mt-10">
          <Link to="/about" className={`${link} text-lg`}>
            Why we started Quietora Labs
          </Link>
        </p>
      </section>

      <section className="overflow-hidden bg-mist">
        <div className="container-q grid gap-14 py-24 md:py-32 lg:grid-cols-[5fr_8fr] lg:items-center lg:gap-16">
          <div>
            <h2 className="text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">Nirata</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              Say what you&apos;re working on, choose how long, and hold the button. Everything on
              your list closes. If your hand opens YouTube anyway, a quiet page reminds you what you
              were doing.
            </p>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              One plan, ₹299 for a year. It isn&apos;t on sale yet, and the people on the waiting
              list get it first.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Button asChild size="lg">
                <Link to="/nirata">See Nirata</Link>
              </Button>
              <Link to="/products/nirata" className={link}>
                How it works
              </Link>
            </div>
          </div>
          <div className="relative pb-[16%] lg:-mr-24">
            <AppWindow
              name="exam"
              alt="The focus page in Nirata, set to 50 minutes with the Exam profile"
              className="w-[88%]"
            />
            <AppWindow
              name="blockpage"
              alt="The page shown for a blocked site: youtube.com is blocked, 41:12 left"
              sizes="(min-width: 1024px) 30vw, 60vw"
              className="absolute bottom-0 right-0 w-[52%]"
            />
          </div>
        </div>
      </section>

      <section className="container-q py-24 md:py-36">
        <h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">
          Five things we won&apos;t bend on.
        </h2>
        <div className="mt-14 md:mt-20">
          <Rows
            items={[
              {
                t: "Nothing renews by itself.",
                d: "You pay for a year. When it ends, it ends, unless you decide to pay again.",
              },
              {
                t: "There is always a way out.",
                d: "Even the strictest lock has an emergency exit, and you can uninstall at any moment. A tool you can't leave is a trap.",
              },
              {
                t: "Your history stays on your laptop.",
                d: "The sites you visit and the hours you spend are written on your own computer. We don't have a copy.",
              },
              {
                t: "No advertising.",
                d: "We'd be back on the wrong side of the screen.",
              },
              {
                t: "If it isn't ready, we say so.",
                d: "You'll find a plain status next to everything we make, including the parts that are only an idea.",
              },
            ]}
          />
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#0b0f1c] text-white">
        <AppImage
          name="scene-study"
          alt=""
          sizes="100vw"
          className="absolute inset-0 h-full object-cover object-right opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080b16] via-[#080b16]/75 to-transparent" />
        <div className="container-q relative py-28 md:py-44">
          <h2 className="max-w-2xl text-4xl font-semibold leading-[1.02] md:text-7xl">
            For colleges that trust their students.
          </h2>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-white/80">
            Quietora Campus is a proposal for colleges, bootcamps and coaching centres. Students
            choose to join. The institution sees how a whole group is doing, and never what one
            student opened. We&apos;re looking for the first few places to try it with.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <Button asChild size="lg" variant="mint" className="shadow-none">
              <Link to="/products/quietora-campus">Read about Campus</Link>
            </Button>
            <Link
              to="/partners"
              className="font-medium underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              Work with us
            </Link>
          </div>
        </div>
      </section>

      <section className="container-q py-24 md:py-36">
        <h2 className="text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">On our desk</h2>
        <div className="mt-12 md:mt-16">
          <ProductList items={PORTFOLIO} />
        </div>
      </section>

      <section className="border-t border-navy/15 bg-mist">
        <div className="container-q grid gap-12 py-24 md:py-32 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">
              Write to us.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              A person reads everything that arrives. If you want to build this with us, the{" "}
              <Link to="/careers" className={link}>
                open roles
              </Link>{" "}
              are here too.
            </p>
          </div>
          <address className="space-y-4 font-display text-xl not-italic tracking-tight text-navy md:text-3xl">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="block break-words underline-offset-8 hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
            <a href={CONTACT_PHONE_TEL} className="block underline-offset-8 hover:underline">
              {CONTACT_PHONE}
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block underline-offset-8 hover:underline"
            >
              WhatsApp
            </a>
            <Link to="/contact" className="block underline-offset-8 hover:underline">
              Send a message here
            </Link>
          </address>
        </div>
      </section>
    </>
  );
}
