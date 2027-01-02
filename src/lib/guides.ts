/**
 * The guides on the Nirata site. Each answers one question people type into a search engine.
 * Check the facts against the sources before changing `checked`.
 */
export type Block =
  | { p: string }
  | { steps: string[] }
  | { list: string[] }
  | { code: string }
  | { image: string; alt: string }
  | { table: { head: string[]; rows: string[][] } };

export type Guide = {
  slug: string;
  /** The page title in search results, up to about 60 characters. */
  title: string;
  /** The text under it, up to about 155 characters. */
  description: string;
  h1: string;
  /** The answer in short, for people who read nothing else. */
  lead: string;
  published: string;
  checked: string;
  sections: { id: string; t: string; body: Block[] }[];
  sources: { label: string; url: string }[];
};

const NOT_YET =
  "Nirata is our own app. It is in development and not on sale yet, and the first builds go to people on the waiting list.";

export const GUIDES: Guide[] = [
  {
    slug: "block-youtube-shorts-on-laptop",
    title: "How to block YouTube Shorts on a laptop, keep YouTube",
    description:
      "Four ways to stop YouTube Shorts on a Windows laptop and still watch lectures: what each one blocks, where it leaks, and which to try first.",
    h1: "How to block YouTube Shorts on a laptop and keep YouTube",
    lead: "Use a browser extension that hides Shorts. It is the only simple way on a laptop that removes Shorts and leaves the rest of YouTube alone. YouTube's own Shorts limit is set in the phone app, and for adults it is a reminder you can dismiss.",
    published: "2026-12-31",
    checked: "2026-12-31",
    sections: [
      {
        id: "extension",
        t: "Hide Shorts with a browser extension",
        body: [
          {
            p: "An extension can change the YouTube page itself, so the Shorts shelf and the Shorts button disappear and a Shorts link no longer plays. Search the Chrome Web Store, Edge Add-ons or Firefox Add-ons for a Shorts blocker.",
          },
          {
            list: [
              "Read what it asks for. A Shorts blocker needs youtube.com, not every website you open.",
              "Look at when it was last updated. YouTube changes its pages often, and an old extension stops working without telling you.",
              "Install it in every browser on the laptop. An extension in Chrome does nothing in Edge.",
              "Private windows need a separate permission, in the extension's settings.",
            ],
          },
          { p: "The weak point is you. Turning an extension off takes two clicks." },
        ],
      },
      {
        id: "policy",
        t: "Block the Shorts address in Chrome or Edge",
        body: [
          {
            p: "Chrome and Edge both read a list of blocked addresses from the Windows registry. It is made for offices and schools, and it works on your own laptop too. The list can hold one part of a site, such as youtube.com/shorts.",
          },
          {
            steps: [
              "Open Start, type regedit and run it as administrator.",
              "For Chrome, go to HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Google\\Chrome. For Edge, HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Microsoft\\Edge. Create the keys that are missing.",
              "Inside it, create a key named URLBlocklist.",
              "In that key, add a string value named 1 with the data youtube.com/shorts.",
              "Close every browser window and open it again.",
            ],
          },
          {
            p: "This stops a Shorts link that opens as a new page. It does not stop everything: Microsoft's own notes say that a page can still move to a blocked address by itself, without reloading, and YouTube works that way when you click around inside it. The browser will also say that it is managed by your organisation. Delete the value to undo it.",
          },
        ],
      },
      {
        id: "youtube-limit",
        t: "What YouTube's own Shorts limit does",
        body: [
          {
            p: "In the YouTube app on a phone, open You, Settings, Time management, Shorts feed limit, and choose 0 minutes. For an adult account you then see a reminder when you open the Shorts feed, and you can dismiss it. For a supervised teen account, a parent sets the limit in Family Center and it does close the feed for the day.",
          },
          { p: "We found no such setting on the YouTube website, so it does little for a laptop." },
        ],
      },
      {
        id: "hosts",
        t: "Why the hosts file can't do it",
        body: [
          {
            p: "The hosts file knows only the names of whole sites. It can close youtube.com, but it can't see the part of the address after the slash, so it can't tell a Short from a lecture. If you don't need YouTube at all while you study, closing the whole site is the stronger choice.",
          },
        ],
      },
      {
        id: "nirata",
        t: "How Nirata does it",
        body: [
          {
            p: "Nirata closes Shorts and keeps the rest of YouTube, during a study session or all the time. It can also hide YouTube's suggestions and comments. With Strict on, you can't take the block away until the session ends.",
          },
          {
            image: "blocks",
            alt: "The blocklists page in Nirata with YouTube and other sites blocked during focus",
          },
          { p: `It needs our browser extension for this. ${NOT_YET}` },
        ],
      },
    ],
    sources: [
      {
        label: "Microsoft: URLBlocklist in Edge",
        url: "https://learn.microsoft.com/en-us/deployedge/microsoft-edge-browser-policies/urlblocklist",
      },
      {
        label: "Google: how blocked addresses are written",
        url: "https://support.google.com/chrome/a/answer/9942583",
      },
      {
        label: "SQ Magazine: what each Shorts setting stops",
        url: "https://sqmagazine.co.uk/turn-off-youtube-shorts/",
      },
    ],
  },
  {
    slug: "block-websites-on-windows",
    title: "How to block websites on Windows 11 and 10, free",
    description:
      "Block a website on a Windows laptop with the hosts file, a Chrome or Edge rule, or a free extension. Exact steps, what gets past each, and how to undo it.",
    h1: "How to block websites on Windows 10 and 11",
    lead: "For one browser, a free extension such as LeechBlock is quickest. For the whole laptop, add the site to the hosts file. For Chrome and Edge together, use their blocked-address rule, which is harder to undo in a weak moment.",
    published: "2026-12-31",
    checked: "2026-12-31",
    sections: [
      {
        id: "hosts",
        t: "With the hosts file",
        body: [
          {
            p: "Windows looks in this file before it asks the internet where a site is. If the file gives a useless address, the site doesn't open. You need an administrator account.",
          },
          {
            steps: [
              "Open Start, type notepad, and choose Run as administrator.",
              "Choose File, Open, and go to C:\\Windows\\System32\\drivers\\etc.",
              "Change the file type from text files to All files, and open the file named hosts.",
              "At the end, add two lines for each site, one with www and one without.",
              "Save, then close every browser window and open it again.",
            ],
          },
          { code: "0.0.0.0 instagram.com\n0.0.0.0 www.instagram.com" },
          {
            p: "If the site still opens, your browser may be using secure DNS, which can skip the hosts file. In Chrome and Edge, look for it under Settings, Privacy and security. Some sites also use extra names, such as m.example.com, and each one needs its own line.",
          },
          { p: "To undo it, delete the lines and save." },
        ],
      },
      {
        id: "policy",
        t: "With a rule in Chrome or Edge",
        body: [
          {
            p: "Both browsers read a list of blocked addresses from the Windows registry. It has two advantages over the hosts file: secure DNS doesn't matter, and one line covers a site and everything under it, such as www and m.",
          },
          {
            steps: [
              "Open Start, type regedit and run it as administrator.",
              "Go to HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Google\\Chrome for Chrome, or HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Microsoft\\Edge for Edge. Create the keys that are missing.",
              "Create a key named URLBlocklist inside it.",
              "Add string values named 1, 2, 3 and so on, each with one site, such as instagram.com.",
              "Restart the browser.",
            ],
          },
          {
            p: "The browser will say that it is managed by your organisation. That is this rule. Firefox does not read it. Take care in the registry, and change only these keys.",
          },
        ],
      },
      {
        id: "extension",
        t: "With a free extension",
        body: [
          {
            p: "LeechBlock NG is free and lets you set hours, days and time limits for up to 30 lists of sites. It has a lockdown for blocking at once, and a password for its settings. It works in the browser where you install it, and it blocks sites only, not programs.",
          },
        ],
      },
      {
        id: "compare",
        t: "What gets past each one",
        body: [
          {
            table: {
              head: ["Way", "Covers", "What gets past it"],
              rows: [
                ["Hosts file", "Every browser", "Secure DNS, a VPN, deleting the line"],
                ["Chrome or Edge rule", "That browser", "Another browser, deleting the rule"],
                ["Extension", "That browser", "Another browser, switching it off"],
              ],
            },
          },
          {
            p: "None of the three closes programs. The Instagram or Discord app opens even when its website is blocked. We have a separate guide for that.",
          },
        ],
      },
      {
        id: "nirata",
        t: "All of it in one place",
        body: [
          {
            p: "Nirata uses the hosts file, the browser rules and an extension together, switches them on when a study session starts and takes them off when it ends. Blocks can also run at certain hours or after a daily limit.",
          },
          {
            image: "protect",
            alt: "The protection page in Nirata, showing that each part of the blocking works",
          },
          { p: NOT_YET },
        ],
      },
    ],
    sources: [
      {
        label: "How-To Geek: editing the hosts file",
        url: "https://www.howtogeek.com/784196/how-to-edit-the-hosts-file-on-windows-10-or-11/",
      },
      {
        label: "Microsoft: URLBlocklist in Edge",
        url: "https://learn.microsoft.com/en-us/deployedge/microsoft-edge-browser-policies/urlblocklist",
      },
      {
        label: "Google: how blocked addresses are written",
        url: "https://support.google.com/chrome/a/answer/9942583",
      },
      {
        label: "LeechBlock NG",
        url: "https://addons.mozilla.org/en-US/firefox/addon/leechblock-ng",
      },
    ],
  },
  {
    slug: "block-apps-while-studying-windows",
    title: "How to block apps on a Windows laptop while studying",
    description:
      "Windows Focus only silences notifications. Here is what really stops games, Discord and other apps from opening on a Windows laptop while you study.",
    h1: "How to block apps on a Windows laptop while you study",
    lead: "Windows has no switch that stops you from opening a game or Discord. Its Focus feature silences notifications and leaves every app open to you. To block apps you need a program made for it, or Microsoft Family Safety on a child's account.",
    published: "2026-12-31",
    checked: "2026-12-31",
    sections: [
      {
        id: "focus",
        t: "What Windows Focus does, and what it doesn't",
        body: [
          {
            steps: [
              "Press Windows and N together.",
              "Choose how long, then select Focus.",
              "Or open Settings, System, Focus, and start it there.",
            ],
          },
          {
            p: "During the session, Do not disturb is on, and apps on the taskbar stop flashing and showing badges. That helps if messages are what pull you away. It does not help if you open the app yourself, because nothing is blocked.",
          },
        ],
      },
      {
        id: "friction",
        t: "Free things that make it harder",
        body: [
          {
            list: [
              "Stop apps from starting with Windows: Settings, Apps, Startup.",
              "Sign out of the app when you finish. Typing a password gives you a moment to think again.",
              "Unpin it from the taskbar and delete its desktop shortcut.",
              "Uninstall games in the weeks before an exam. Most keep your progress online, but check first.",
              "Make a second Windows account for studying, and leave games signed out there.",
            ],
          },
          { p: "None of this is a lock. For many people it is enough." },
        ],
      },
      {
        id: "programs",
        t: "Programs that block other programs",
        body: [
          {
            list: [
              "Cold Turkey Blocker blocks websites in its free version. Blocking apps is part of Pro, which you pay for once.",
              "Freedom blocks websites and Windows apps in sessions you start or plan. It has a free version and a 7-day trial of its Premium plan.",
              "Microsoft Family Safety is free, and limits apps and games on a child's account. It is made for parents, not for limiting yourself.",
            ],
          },
          {
            p: "Whichever you choose, check three things: does it close an app that is already open, does it survive a restart, and how do you get out in an emergency.",
          },
        ],
      },
      {
        id: "browser",
        t: "Block the website as well",
        body: [
          {
            p: "Discord, Instagram, WhatsApp and many games also run in a browser. If you block only the app, you will find yourself on the website a minute later. Block both together.",
          },
        ],
      },
      {
        id: "nirata",
        t: "How Nirata does it",
        body: [
          {
            p: "In Nirata you pick from the programs on your laptop and from websites, in one list. When a session starts they close, and an app that you open again is closed again. A session carries on after a restart, so switching the laptop off is not a way around it. If something urgent comes up, an emergency exit opens everything after a minute.",
          },
          {
            image: "exam",
            alt: "The focus page in Nirata with the Exam profile, a goal typed in and Strict on",
          },
          { p: NOT_YET },
        ],
      },
    ],
    sources: [
      {
        label: "Microsoft: Focus in Windows",
        url: "https://support.microsoft.com/windows/how-to-use-focus-in-windows-11-cbcc9ddb-8164-43fa-8919-b9a2af072382",
      },
      { label: "Cold Turkey: free and Pro", url: "https://getcoldturkey.com/pricing/" },
      { label: "Freedom for Windows", url: "https://freedom.to/freedom-for-windows" },
      {
        label: "Microsoft Family Safety: app and game limits",
        url: "https://support.microsoft.com/en-US/family-safety/set-app-and-game-limits",
      },
    ],
  },
  {
    slug: "website-blockers-for-windows",
    title: "Website and app blockers for Windows, compared",
    description:
      "LeechBlock, Cold Turkey, Freedom, Microsoft Family Safety and Nirata side by side: what each blocks on Windows, what is free, and who each one suits.",
    h1: "Website and app blockers for Windows, compared",
    lead: "If you only need websites blocked in one browser, use LeechBlock: it's free. If you need apps blocked too, look at Cold Turkey or Freedom. For a child's laptop, start with Microsoft Family Safety, which is also free.",
    published: "2026-12-31",
    checked: "2026-12-31",
    sections: [
      {
        id: "who",
        t: "Who wrote this",
        body: [
          {
            p: "We make Nirata, which is in the table, so read this with that in mind. We have not tested the other four side by side. What we say about them comes from their own pages, linked at the end, and prices are left out where we could not confirm them.",
          },
        ],
      },
      {
        id: "table",
        t: "Side by side",
        body: [
          {
            table: {
              head: ["", "Websites", "Windows apps", "Free version"],
              rows: [
                ["LeechBlock NG", "Yes, in its browser", "No", "All of it is free"],
                ["Cold Turkey Blocker", "Yes", "Yes, in Pro", "Yes, for websites"],
                ["Freedom", "Yes", "Yes", "Yes, and a 7-day Premium trial"],
                ["Microsoft Family Safety", "Yes, in Edge", "Yes, daily limits", "Yes"],
                ["Nirata", "Yes, and parts of sites", "Yes", "No. ₹299 a year, not on sale yet"],
              ],
            },
          },
        ],
      },
      {
        id: "leechblock",
        t: "LeechBlock NG",
        body: [
          {
            p: "A free browser extension with a lot of control: hours, days, time limits, up to 30 lists, a password and a countdown before a page opens. It covers one browser, so you have to set it up in each one you use.",
          },
        ],
      },
      {
        id: "cold-turkey",
        t: "Cold Turkey Blocker",
        body: [
          {
            p: "For Windows and Mac. The free version blocks websites with timed blocks. Pro adds apps, schedules, passwords and all of its locks, and you pay for it once. Students can ask for 20% off. It suits people who want a strict lock and one payment.",
          },
        ],
      },
      {
        id: "freedom",
        t: "Freedom",
        body: [
          {
            p: "Blocks websites and Windows apps in sessions that you start now, plan ahead or repeat. It also runs on phones, which makes it the one to look at if you want the same block on your phone and your laptop.",
          },
        ],
      },
      {
        id: "family-safety",
        t: "Microsoft Family Safety",
        body: [
          {
            p: "For parents. It limits screen time, apps and games on a child's Microsoft account. Its website filter works only in Edge, and other common browsers are blocked while the filter is on. It is not meant for limiting yourself.",
          },
        ],
      },
      {
        id: "nirata",
        t: "Nirata",
        body: [
          {
            p: "Ours. It is built around study sessions for students on Windows. It blocks websites, apps and parts of sites, such as Shorts without the rest of YouTube. It costs ₹299 a year, with no automatic renewal. Limits set by a parent from their phone are planned, and not in the app yet.",
          },
          {
            p: "It is also the newest here. It is still in development, it isn't on sale yet, and it has far less use behind it than the others. If you need something today, choose one of the four above.",
          },
          {
            image: "blockpage",
            alt: "The page Nirata shows for a blocked site, with the goal of the session and the time left",
          },
        ],
      },
    ],
    sources: [
      {
        label: "LeechBlock NG",
        url: "https://addons.mozilla.org/en-US/firefox/addon/leechblock-ng",
      },
      { label: "Cold Turkey: free and Pro", url: "https://getcoldturkey.com/pricing/" },
      { label: "Freedom for Windows", url: "https://freedom.to/freedom-for-windows" },
      {
        label: "Microsoft Family Safety",
        url: "https://www.microsoft.com/en-in/microsoft-365/family-safety",
      },
    ],
  },
  {
    slug: "limit-screen-time-child-windows-laptop",
    title: "How to limit screen time on a child's Windows laptop",
    description:
      "Set daily limits for apps, games and websites on your child's Windows laptop with free Microsoft Family Safety. Exact steps, and what it can't do.",
    h1: "How to limit screen time on your child's Windows laptop",
    lead: "Start with Microsoft Family Safety. It is free and made for Windows 10 and 11. Your child needs their own Microsoft account on the laptop, and you set the limits from your phone or a browser.",
    published: "2026-12-31",
    checked: "2026-12-31",
    sections: [
      {
        id: "before",
        t: "Before you start",
        body: [
          {
            list: [
              "Give your child their own Windows account, signed in with their own Microsoft account. If you share one account, the limits have no one to apply to.",
              "Make it a standard account, not an administrator. An administrator can undo most limits.",
              "Add them to your family group at account.microsoft.com/family.",
              "Tell them what you're setting, and why. Limits that a child finds by surprise turn into a contest.",
            ],
          },
        ],
      },
      {
        id: "apps",
        t: "Limit apps and games",
        body: [
          {
            steps: [
              "Open the Family Safety app, or account.microsoft.com/family, and choose your child.",
              "Choose Windows, then Set time limits, then Apps, features, and games.",
              "Turn on App and game limits.",
              "Choose the app or game, then set the time for each day and the hours when it may be used.",
            ],
          },
          {
            p: "These limits are for apps and games. Microsoft says that time limits don't apply to websites, so an hour of a game's app does not cover the same game in a browser. In the settings of an app, look for Block related websites.",
          },
        ],
      },
      {
        id: "websites",
        t: "Block websites",
        body: [
          {
            steps: [
              "On account.microsoft.com/family, open your child's overview.",
              "Choose Edge.",
              "Turn on Filter inappropriate websites and searches.",
              "Add addresses under Blocked sites. Or turn on Only use allowed websites, and list the few that are fine.",
            ],
          },
          {
            p: "The filter works only in Edge. While it is on, other browsers such as Chrome are blocked, so that they can't be used to get past it. If the school needs Chrome, plan for that before you switch it on.",
          },
        ],
      },
      {
        id: "gaps",
        t: "What it doesn't do",
        body: [
          {
            list: [
              "It can't close part of a site. YouTube is open or shut, Shorts and lectures alike.",
              "It has no study sessions, so the limits don't know the difference between homework and a free evening.",
              "It doesn't cover a laptop where the child signs in with a different account.",
            ],
          },
        ],
      },
      {
        id: "nirata",
        t: "What we are planning for parents in Nirata",
        body: [
          {
            p: "Parent mode is not in the app you can download today. The plan is made for a student's laptop: you link it to your phone with a QR code, set daily screen time and a limit for each app, answer when your child asks to open something, and get a report each week. Your child can start study sessions in the same app, and it can close Shorts and leave the lectures. That part works already.",
          },
          {
            p: "The laptop notes which app or site is in front, and for how long. It never records what is typed, messages or pictures of the screen.",
          },
          {
            p: `${NOT_YET} The parent plan is planned at ₹499 a year, with the first 7 days free. Family Safety costs nothing and is here today, so begin there.`,
          },
        ],
      },
    ],
    sources: [
      {
        label: "Microsoft: app and game limits",
        url: "https://support.microsoft.com/en-US/family-safety/set-app-and-game-limits",
      },
      {
        label: "Microsoft: website and search filters",
        url: "https://support.microsoft.com/en-us/family-safety/filter-websites-and-searches-using-microsoft-family-safety",
      },
      {
        label: "Microsoft Family Safety",
        url: "https://www.microsoft.com/en-in/microsoft-365/family-safety",
      },
    ],
  },
  {
    slug: "block-instagram-on-laptop",
    title: "How to block Instagram on a laptop, or only the feed",
    description:
      "Block Instagram on a Windows laptop in the browser and as an app, or keep your messages and hide only the feed and Reels. Free steps first.",
    h1: "How to block Instagram on a laptop, or only the feed",
    lead: "Decide first whether you need your messages. If you don't, block instagram.com for the whole laptop with the hosts file and remove the app. If you do, leave the site open and hide the feed and Reels with a browser extension.",
    published: "2026-12-31",
    checked: "2026-12-31",
    sections: [
      {
        id: "whole",
        t: "Block all of Instagram",
        body: [
          {
            steps: [
              "Open Start, type notepad, and choose Run as administrator.",
              "Choose File, Open, and go to C:\\Windows\\System32\\drivers\\etc.",
              "Change the file type to All files and open the file named hosts.",
              "Add the two lines below at the end, and save.",
              "Close every browser window and open it again.",
            ],
          },
          { code: "0.0.0.0 instagram.com\n0.0.0.0 www.instagram.com" },
          {
            p: "If it still opens, your browser may be using secure DNS, which can skip this file. A rule in Chrome or Edge gets around that. The steps are in our guide to blocking websites on Windows.",
          },
          { p: "To undo it, delete the two lines and save." },
        ],
      },
      {
        id: "app",
        t: "Don't forget the app",
        body: [
          {
            p: "If you installed Instagram from the Microsoft Store or as an app from your browser, remove it as well: Settings, Apps, Installed apps, Instagram, Uninstall. Otherwise the shortest way back to the feed is still on your taskbar.",
          },
        ],
      },
      {
        id: "feed",
        t: "Keep messages, hide the feed",
        body: [
          {
            p: "The hosts file can't do this, because it only knows whole sites. An extension can, because it changes the page after it loads. Look in your browser's own extension store for one that hides the Instagram feed and Reels.",
          },
          {
            list: [
              "Choose one that asks for access to instagram.com only.",
              "Check that it was updated in the last few months.",
              "Bookmark instagram.com/direct/inbox and open that instead of the home page.",
            ],
          },
          {
            p: "With the bookmark, you open your messages without passing the feed on the way.",
          },
        ],
      },
      {
        id: "phone",
        t: "Your phone is still there",
        body: [
          {
            p: "A block on the laptop does nothing for the phone beside it. Put the phone in another room while you study, or set a daily limit on it: Digital Wellbeing on Android, Screen Time on an iPhone.",
          },
        ],
      },
      {
        id: "nirata",
        t: "How Nirata does it",
        body: [
          {
            p: "In Nirata you choose between closing Instagram completely and hiding only its feed. It can happen during study sessions, at certain hours, or after a daily limit, and it goes away by itself afterwards.",
          },
          {
            image: "blockpage",
            alt: "The page Nirata shows for a blocked site, with the goal of the session and the time left",
          },
          { p: `Hiding part of a site needs our browser extension. ${NOT_YET}` },
        ],
      },
    ],
    sources: [
      {
        label: "How-To Geek: editing the hosts file",
        url: "https://www.howtogeek.com/784196/how-to-edit-the-hosts-file-on-windows-10-or-11/",
      },
    ],
  },
  {
    slug: "set-up-laptop-for-exam-study",
    title: "How to set up a Windows laptop for exam study",
    description:
      "Preparing for JEE, NEET, boards or semester exams on a laptop? Set up Windows in half an hour so lectures stay open and everything else stays shut.",
    h1: "How to set up a Windows laptop for exam study",
    lead: "Make a second Windows account that has only your study things in it. Then silence notifications, block the sites that pull you away, and plan sessions you can keep. It takes about half an hour, once.",
    published: "2026-12-31",
    checked: "2026-12-31",
    sections: [
      {
        id: "account",
        t: "Make an account only for studying",
        body: [
          {
            steps: [
              "Open Settings, Accounts, Other user, and choose Add account.",
              "Sign in to it. Its desktop and browser start empty, with none of your logins.",
              "Sign in only to what you need: your coaching or college site, email and notes.",
              "Pin those to the taskbar. Leave games, social sites and chat signed out.",
            ],
          },
          {
            p: "This costs nothing. Saved passwords and open tabs keep a distraction one click away, and here you have neither.",
          },
        ],
      },
      {
        id: "quiet",
        t: "Silence it",
        body: [
          {
            steps: [
              "Press Windows and N together, choose a length, and select Focus. Notifications stop until it ends.",
              "In Settings, Apps, Startup, switch off everything that opens by itself.",
              "In your browser's settings, turn off notifications from websites.",
            ],
          },
        ],
      },
      {
        id: "youtube",
        t: "Keep the lectures, lose the rest",
        body: [
          {
            p: "If your lectures are on YouTube, you can't block all of it. Make playlists of the lectures you need while you are fresh, and open the playlist, never the home page. Then hide Shorts and suggestions with an extension. Our guide to blocking Shorts explains how to choose one.",
          },
          {
            p: "If your lectures can be downloaded in your course's own app, do that and switch off the Wi-Fi for the session. Nothing blocks better.",
          },
        ],
      },
      {
        id: "sessions",
        t: "Plan sessions you can keep",
        body: [
          {
            list: [
              "Start with 25 or 50 minutes and a real break away from the screen. Make them longer only when they feel easy.",
              "Write one line before you begin: the chapter, or the number of problems. A vague plan is easy to leave.",
              "Do past papers at the hour of the real exam, with everything closed.",
              "Count sessions finished, not hours sat at the desk.",
            ],
          },
        ],
      },
      {
        id: "parents",
        t: "If you're a parent setting this up",
        body: [
          {
            p: "Do it together, and let your child choose what gets blocked. For younger children, Microsoft Family Safety is free and sets daily limits. We wrote a separate guide with the steps.",
          },
        ],
      },
      {
        id: "nirata",
        t: "What Nirata adds",
        body: [
          {
            p: "Nirata has an Exam profile. You write what you'll work on, choose how long, and hold the button. The sites and apps on your list close until the session ends, and with Strict on you can't take a block away in the middle. Sessions can also start by themselves on the days and hours you choose.",
          },
          {
            image: "exam",
            alt: "The focus page in Nirata with the Exam profile, a goal typed in and Strict on",
          },
          { p: NOT_YET },
        ],
      },
    ],
    sources: [
      {
        label: "Microsoft: Focus in Windows",
        url: "https://support.microsoft.com/windows/how-to-use-focus-in-windows-11-cbcc9ddb-8164-43fa-8919-b9a2af072382",
      },
      {
        label: "Microsoft: user accounts in Windows",
        url: "https://support.microsoft.com/en-us/windows/security/identity-signin/manage-user-accounts-in-windows",
      },
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
