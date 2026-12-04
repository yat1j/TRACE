/**
 * Subtle matte backdrop for the console shell.
 * For the landing page, HeroSphereCanvas renders the interactive 3D particle sphere & wireframe mesh.
 */
export default function TelemetryBackground({ intensity = 'console' }) {
  if (intensity === 'landing') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#030306]"
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[#07070B]"
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 35% at 50% 0%, rgba(59, 91, 219, 0.08) 0%, transparent 70%)',
        }}
      />
    </div>
  )
}
