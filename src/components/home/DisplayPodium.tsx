export function DisplayPodium() {
  return (
    <div className="display-podium" aria-hidden="true">
      <div className="podium-shadow" />
      <div className="podium-body">
        <div className="podium-top">
          <div className="podium-reflection" />
        </div>
        <div className="podium-rim" />
        <div className="podium-side">
          <div className="podium-side-highlight" />
        </div>
      </div>
      <div className="podium-glow" />
    </div>
  );
}
