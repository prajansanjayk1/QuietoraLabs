/** Prices, plans and builds shown on the Nirata pages. Change them here and every page follows. */

export type Plan = {
  id: "student" | "parent";
  name: string;
  price: number;
  per: string;
  lead: string;
  trial?: string;
  /** Set while the plan is not part of the app people can download. */
  later?: string;
  points: string[];
};

export const PLANS: Plan[] = [
  {
    id: "student",
    name: "Student",
    price: 299,
    per: "a year",
    lead: "For one person who wants their own attention back.",
    points: [
      "Sessions, schedules, profiles and tasks",
      "Blocking for sites, apps and parts of sites",
      "Strict and commitments up to 30 days",
      "Worlds, sound and your own music",
      "An emergency exit that is always there",
    ],
  },
  {
    id: "parent",
    name: "Parent",
    price: 499,
    per: "a year",
    lead: "For a parent who looks after a child's laptop from their phone.",
    later: "Coming later. It is not in the app you can download today.",
    trial: "The first 7 days are free. They start when you link the first laptop.",
    points: [
      "Everything in Student, on your child's laptop",
      "The Nirata parent app on your phone, linked by a QR code",
      "Daily screen time and limits per app",
      "Requests to open an app, which you allow or turn down",
      "A report of the week",
      "Tamper protection: only you can switch it off or remove it",
    ],
  },
];

export const DISCOUNT_NOTE = "Have a discount code? You can enter it when you pay.";

/**
 * The Windows build. It has no version number here, because a new build comes out every few
 * days. `url` stays empty until the file is hosted; point it at the newest build.
 */
export type Build = {
  os: "windows" | "linux";
  name: string;
  url: string;
  needs: string[];
};

export const WINDOWS: Build = {
  os: "windows",
  name: "Windows",
  url: "/downloads/Nirata-0.35.1-Setup.exe",
  needs: [
    "64-bit Windows 10 or 11",
    ".NET Framework 4.8, already part of Windows 10 from version 1903",
    "Internet the first time you sign in. After that it works offline",
  ],
};

/** Linux is being built. These are the systems it is planned for. */
export const LINUX_TARGETS = [
  { name: "Ubuntu, Debian, Kali, Mint", format: ".deb" },
  { name: "Fedora, openSUSE", format: ".rpm" },
  { name: "Arch and any other", format: "AppImage" },
] as const;
