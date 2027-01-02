import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

// Stands in for the Cashfree checkout until the merchant account is approved.
export function BuyPlaceholder() {
  return (
    <div className="mt-8">
      <Button size="lg" disabled className="rounded-lg">
        Online payment opens soon
      </Button>
      <p className="mt-3 text-base text-muted-foreground">
        We aren&apos;t taking payments yet.{" "}
        <Link to="/waitlist" className="text-ocean underline underline-offset-4">
          Join the waiting list
        </Link>{" "}
        and we&apos;ll write to you when it opens.
      </p>
    </div>
  );
}
