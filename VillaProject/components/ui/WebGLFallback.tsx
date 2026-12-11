import { VillaElevation } from "./VillaElevation";

/** Static architectural fallback for devices without WebGL. The rest of the site still works. */
export function WebGLFallback() {
  return (
    <div className="fixed inset-0 z-0 flex items-center justify-center bg-[radial-gradient(ellipse_at_50%_40%,#2a2723_0%,#101010_70%)]">
      <div className="w-[min(92vw,1100px)] text-champagne/70">
        <VillaElevation className="h-auto w-full" />
        <p className="label mt-8 text-center text-stone/60">
          Interactive 3D needs WebGL, which this browser has turned off. Showing the architectural elevation instead.
        </p>
      </div>
    </div>
  );
}
