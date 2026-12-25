import { chosen, type Answers } from "./waitlist";

/**
 * The mail a person gets after joining, written from their answers. It repeats only options we
 * offered, never what they typed, so the form can't be used to send someone else's words.
 */
export function waitlistMail(name: string, a: Answers) {
  const first = name.trim().split(/\s+/)[0] ?? "";
  const hello = /^[\p{L}\p{M}'’-]{2,30}$/u.test(first) ? `Hi ${first},` : "Hi,";
  const p: string[] = [];
  const pulls = chosen(a["pulls"]);
  const forChild = a["age"]?.startsWith("I'm a parent");

  p.push(
    forChild
      ? "Thank you for joining the Nirata waiting list on someone's behalf. Everything we send will come to you, not to them."
      : "Thank you for joining the Nirata waiting list. Here is what we took from your answers.",
  );

  if (pulls.includes("YouTube videos") || pulls.includes("Shorts and Reels"))
    p.push(
      "You named YouTube or Shorts. Nirata can close the whole site while you work, or keep the lectures and hide only Shorts, the suggestions and the comments. You choose which.",
    );
  else if (pulls.includes("Instagram"))
    p.push(
      "You named Instagram. Nirata can close it completely while you work, or leave messages open and hide the feed and Reels.",
    );
  else if (pulls.includes("Games"))
    p.push(
      "You named games. Nirata finds the programs on your computer by itself. Pick the games once and they stay closed for every session.",
    );
  else if (pulls.includes("WhatsApp or Telegram") || pulls.includes("Work chat and email"))
    p.push(
      "You named chat. If you can't be without it all day, Nirata can close it for a session only, and open it again at the break.",
    );
  else if (pulls.length)
    p.push(
      "Whatever takes your time, you add it to Nirata once and choose when it closes: during a session, at set hours, or after a daily limit.",
    );

  const when: Record<string, string> = {
    Morning:
      "You said mornings are hardest. Until Nirata is ready, try leaving tomorrow's first task open on the screen tonight, and nothing else.",
    Afternoon:
      "You said afternoons are hardest. Until Nirata is ready, try one 25-minute session straight after lunch, before you open anything else.",
    Evening:
      "You said evenings are hardest. Until Nirata is ready, try deciding your stopping time before you start. An evening with an end is easier to begin.",
    "Late at night":
      "You said late nights are hardest. Until Nirata is ready, try charging your phone outside the room you work in, for tonight only.",
    "All day, honestly":
      "You said it's hard all day. Until Nirata is ready, don't fix the whole day. Pick one hour and protect only that.",
  };
  const tip = when[a["when"] ?? ""];
  if (tip) p.push(tip);

  switch (a["strict"]) {
    case "Lock it until the session ends":
    case "Lock it for days":
      p.push(
        "You want it to be hard to give in. That's what Strict is for. There is always an emergency exit after a one-minute wait, so a lock can never leave you stuck.",
      );
  }

  switch (a["windows"]) {
    case "Windows 11":
    case "Windows 10":
      p.push(`You're on ${a["windows"]}, which is exactly what we need to test on next.`);
      break;
    case "Windows, not sure which":
      p.push(
        "To see which Windows you have, press the Windows key and R together, type winver and press Enter. It helps us if you reply with what it says.",
      );
      break;
    case "Mac":
    case "Linux":
    case "I mostly use a phone":
      p.push(
        "Nirata is only for Windows at the moment. We've kept your answer, and we'll write if that changes.",
      );
  }

  const testing = a["help"] === "Send me an early build" || a["help"]?.startsWith("I'd also talk");
  p.push(
    testing
      ? "You offered to help with testing. When there is a build for ordinary laptops we'll send you the link, a short list of things to try, and how to remove it cleanly."
      : "You'll hear from us when there is something you can use. We don't have a date yet, and we'd rather say so than guess.",
  );
  p.push(
    "You can reply to this mail and a person will read it. If you'd like to leave the list, reply with the word remove and we'll delete your answers.",
  );

  const subject = testing
    ? "You're on the list, and thank you for offering to test"
    : "You're on the Nirata waiting list";
  const end = ["Quietora Labs", "https://nirata.quietoralabs.in"];
  const text = [hello, ...p, end.join("\n")].join("\n\n");
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#ffffff"><div style="max-width:560px;margin:0 auto;padding:32px 20px;font:16px/1.6 -apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0c2441">${[hello, ...p].map((t) => `<p style="margin:0 0 18px">${esc(t)}</p>`).join("")}<p style="margin:28px 0 0">${end[0]}<br><a href="${end[1]}" style="color:#00728a">nirata.quietoralabs.in</a></p></div></body></html>`;
  return { subject, text, html };
}
