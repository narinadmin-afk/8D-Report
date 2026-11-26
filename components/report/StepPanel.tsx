"use client";

import type { StepKey } from "@/lib/types";
import { D0Step } from "./steps/D0Step";
import { D1Step } from "./steps/D1Step";
import { D2Step } from "./steps/D2Step";
import { D3Step } from "./steps/D3Step";
import { D4Step } from "./steps/D4Step";
import { D5Step } from "./steps/D5Step";
import { D6Step } from "./steps/D6Step";
import { D7Step } from "./steps/D7Step";
import { D8Step } from "./steps/D8Step";
import type { StepProps } from "./types";

export function StepPanel({
  step,
  ...props
}: StepProps & { step: StepKey; onRequestClose: () => void }) {
  switch (step) {
    case "D0":
      return <D0Step {...props} />;
    case "D1":
      return <D1Step {...props} />;
    case "D2":
      return <D2Step {...props} />;
    case "D3":
      return <D3Step {...props} />;
    case "D4":
      return <D4Step {...props} />;
    case "D5":
      return <D5Step {...props} />;
    case "D6":
      return <D6Step {...props} />;
    case "D7":
      return <D7Step {...props} />;
    case "D8":
      return <D8Step {...props} />;
    default:
      return null;
  }
}
