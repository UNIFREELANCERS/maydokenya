import { HeroProductShowcase } from "./HeroProductShowcase";

export function ShowroomEnvironment() {
  return (
    <div className="showroom-environment">
      <div className="showroom-backdrop" aria-hidden="true" />
      <HeroProductShowcase />
    </div>
  );
}
