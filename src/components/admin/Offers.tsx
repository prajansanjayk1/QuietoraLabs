import { useState } from "react";
import { FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { longDay, payText, today } from "@/lib/offer-letter";
import type { Offer } from "@/lib/offers.functions";
import { cn } from "@/lib/utils";
import type { AdminData } from "./data";
import { PageHead, Problem, SearchBox, says } from "./shared";

const shortDay = (d: string) => longDay(d).replace(/^(\d+ \w{3})\w* \d+$/, "$1");
export const isLate = (o: Offer) => o.status === "sent" && o.letter.replyBy < today();

/** Where an offer stands, in a few words. */
export function offerState(o: Offer) {
  if (isLate(o)) return `No answer by ${shortDay(o.letter.replyBy)}`;
  return {
    draft: "Draft offer",
    sending: "Being sent",
    sent: `Offer sent, open until ${shortDay(o.letter.replyBy)}`,
    accepted: "Offer accepted",
    declined: "Offer declined",
    withdrawn: "Offer withdrawn",
  }[o.status];
}

export function Offers({ data, go }: { data: AdminData; go: (to: { offer: string }) => void }) {
  const [typed, setTyped] = useState("");
  const q = typed.trim().toLowerCase();
  const shown = data.offers.filter((o) =>
    [o.letter.name, o.letter.email, o.letter.role, o.ref].some((v) => v.toLowerCase().includes(q)),
  );
  return (
    <>
      <PageHead title="Offer letters">
        <Button onClick={() => go({ offer: "new" })}>
          <FilePlus2 /> New offer letter
        </Button>
      </PageHead>
      {data.offersFailed ? (
        <Problem again={() => void data.reloadOffers()}>{says(data.offersFailed)}</Problem>
      ) : data.offers.length === 0 ? (
        <p className="border-t border-border py-6 text-muted-foreground">
          There are no offer letters yet. Press “Make offer letter” beside a candidate, and it is
          filled in for you.
        </p>
      ) : (
        <>
          <div className="flex pb-4">
            <SearchBox value={typed} onChange={setTyped} />
          </div>
          {shown.length === 0 && (
            <p className="border-t border-border py-6 text-muted-foreground">
              No offer fits this search.
            </p>
          )}
          <ul className="divide-y divide-border border-y border-border">
            {shown.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => go({ offer: o.id })}
                  className="grid w-full cursor-pointer gap-x-6 gap-y-1 py-4 text-left hover:bg-muted sm:grid-cols-[1fr_15rem] sm:items-center sm:px-2"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-bold text-navy">
                      {o.letter.name}
                    </span>
                    <span className="block text-muted-foreground">
                      {o.letter.role}, {payText(o.letter)}, from {longDay(o.letter.start)}
                    </span>
                  </span>
                  <span className="sm:text-right">
                    <span
                      className={cn(
                        "block font-semibold text-navy",
                        o.status === "accepted" && "text-ocean",
                        isLate(o) && "text-destructive",
                      )}
                    >
                      {offerState(o)}
                    </span>
                    <span className="block text-muted-foreground">{o.ref}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
