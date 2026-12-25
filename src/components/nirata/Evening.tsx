import { useEffect, useRef, useState } from "react";
import { AppWindow } from "@/components/site/AppImage";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    time: "7:02 pm",
    title: "You say what the evening is for.",
    text: "Pick the Exam profile and write one line: Thermodynamics, chapter 6. Fifty minutes, three rounds, ten-minute breaks. Only the four sites you need will open.",
    image: "exam",
    alt: "The focus page in Nirata with the Exam profile, 50 minutes and Strict turned on",
  },
  {
    time: "7:03 pm",
    title: "You hold the button, and the room changes.",
    text: "You have to hold it, not tap it, so a session never starts by accident. The screen fills with rain on a window and a clock.",
    image: "world-study",
    alt: "A session in full screen: a rainy window at night, a lamp and a timer",
  },
  {
    time: "7:12 pm",
    title: "Your hand opens YouTube by itself.",
    text: "Everyone's does. The page tells you what you were working on and how long is left. Most nights that is enough.",
    image: "blockpage",
    alt: "The page shown for a blocked site: youtube.com is blocked, 41:12 left",
  },
  {
    time: "7:53 pm",
    title: "Then a real break.",
    text: "Ten minutes, and the sites you closed open again. The next round starts when the break ends.",
    image: "world-break",
    alt: "A break in full screen: koi in a pond and 9:55 left",
  },
  {
    time: "Sunday",
    title: "You look back at the week.",
    text: "Screen time and focused time, day by day. It is written on your own computer, and we never see it.",
    image: "stats",
    alt: "The analytics page in Nirata with seven days of screen time and focused time",
  },
];

/** One evening with the app. On wide screens the picture stays while the words move past it. */
export function Evening() {
  const [now, setNow] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const io = new IntersectionObserver(
      (seen) => {
        for (const e of seen) if (e.isIntersecting) setNow(items.indexOf(e.target));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, []);

  return (
    <section className="container-q py-24 md:py-36">
      <h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">
        A Tuesday evening in exam season.
      </h2>
      <div className="mt-14 lg:mt-0 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-16">
        <ol ref={list} className="space-y-16 lg:space-y-0">
          {STEPS.map((s, i) => (
            <li key={s.time} className="lg:flex lg:min-h-[72vh] lg:flex-col lg:justify-center">
              <div
                className={cn(
                  "transition-opacity duration-500",
                  i === now ? "lg:opacity-100" : "lg:opacity-30",
                )}
              >
                <p className="text-lg tabular-nums text-ocean">{s.time}</p>
                <h3 className="mt-2 text-2xl font-semibold leading-tight text-navy md:text-3xl">
                  {s.title}
                </h3>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
                  {s.text}
                </p>
              </div>
              <AppWindow name={s.image} alt={s.alt} className="mt-7 lg:hidden" />
            </li>
          ))}
        </ol>
        <div className="hidden lg:block">
          <div className="sticky top-0 grid h-screen items-center">
            {STEPS.map((s, i) => (
              <AppWindow
                key={s.image}
                name={s.image}
                alt={i === now ? s.alt : ""}
                className={cn(
                  "col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out",
                  i === now ? "opacity-100" : "translate-y-3 opacity-0",
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
