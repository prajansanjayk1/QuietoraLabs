import { BadHalf } from "@/components/nirata/home/BadHalf";
import { Climb } from "@/components/nirata/home/Climb";
import { HoldToBegin } from "@/components/nirata/home/HoldToBegin";
import { Price, WhenYouSlip, YourWeek } from "@/components/nirata/home/Sections";
import { Worlds } from "@/components/nirata/home/Worlds";

export const nirataMeta = [
  "Nirata: website and app blocker for students on Windows",
  "Block distracting websites and apps while you study on a Windows laptop. Hide Shorts and keep the lecture. ₹299 a year, made in India.",
] as const;

/** One climb: out of the noise, through the clouds, a working day above them, and then the night. */
export function NirataHome() {
  return (
    <div className="nx">
      <Climb />
      <HoldToBegin />
      <BadHalf />
      <Worlds />
      <WhenYouSlip />
      <YourWeek />
      <Price />
    </div>
  );
}
