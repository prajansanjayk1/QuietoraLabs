import { chosen, type Answers } from "./waitlist";

/**
 * The mail a person gets after joining: a short plain note from Prajan. Plain text, one link and
 * a question to answer, because replies are what teach Gmail to put it in the inbox. It repeats
 * only options we offered, never what they typed, so the form can't send someone else's words.
 */
export function waitlistMail(name: string, a: Answers) {
  const first = name.trim().split(/\s+/)[0] ?? "";
  const known = /^[\p{L}\p{M}'’-]{2,30}$/u.test(first);
  const p: string[] = [known ? `Hi ${first},` : "Hi,"];
  const pulls = chosen(a["pulls"]);
  const forChild = a["age"]?.startsWith("I'm a parent");

  p.push(
    forChild
      ? "I'm Prajan, and I'm building Nirata at Quietora Labs. Thanks for joining the waiting list for someone younger. Everything I send will come to you, not to them."
      : "I'm Prajan, and I'm building Nirata at Quietora Labs. Thanks for joining the waiting list.",
  );

  if (pulls.includes("YouTube videos") || pulls.includes("Shorts and Reels"))
    p.push(
      "You mentioned YouTube or Shorts. Nirata can close the whole site while you work, or keep the lectures and hide only the Shorts and suggestions.",
    );
  else if (pulls.includes("Instagram"))
    p.push(
      "You mentioned Instagram. Nirata can close it while you work, or keep your messages and hide the feed and Reels.",
    );
  else if (pulls.includes("Games"))
    p.push("You mentioned games. Pick them once in Nirata and they stay closed in every session.");
  else if (pulls.includes("WhatsApp or Telegram") || pulls.includes("Work chat and email"))
    p.push("You mentioned chat. Nirata can close it for a session and open it again at the break.");

  const testing = a["help"] === "Send me an early build" || a["help"]?.startsWith("I'd also talk");
  if (["Mac", "Linux", "I mostly use a phone"].includes(a["windows"] ?? ""))
    p.push("Nirata only runs on Windows for now. I'll write to you if that changes.");
  else if (testing)
    p.push("You offered to test it, thank you. I'll write when there is a build for you to try.");
  else p.push("I don't have a release date yet. I'll write when there is something you can use.");

  p.push(
    a["windows"] === "Windows, not sure which"
      ? "Could you tell me which Windows you have? Press the Windows key and R, type winver, press Enter, and reply with what it says."
      : "One question: what have you already tried to stay focused, and why didn't it last? Just reply, it comes straight to me.",
  );
  p.push("If you'd rather not be on the list, reply with the word remove and I'll delete your answers.");
  p.push("Prajan\nQuietora Labs\nhttps://nirata.quietoralabs.in");

  return { subject: "Thanks for joining the Nirata list", text: p.join("\n\n") };
}
