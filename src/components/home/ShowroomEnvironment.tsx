import { DisplayPodium } from "./DisplayPodium";
import { HeroProductShowcase } from "./HeroProductShowcase";

export function ShowroomEnvironment() {
  return (
    <div className="showroom-environment">
      <div className="showroom-backdrop" aria-hidden="true" />
      <div className="showroom-floor" aria-hidden="true" />
      <div className="showroom-light showroom-light-magenta" aria-hidden="true" />
      <div className="showroom-light showroom-light-teal" aria-hidden="true" />
      <HeroProductShowcase />
      <DisplayPodium />
    </div>
  );
}
