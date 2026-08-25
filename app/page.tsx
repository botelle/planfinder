// Placeholder home page. The real search UI (search box, example chips,
// results grid, parse-transparency drawer) lands in the UI module. This keeps
// the scaffold building and gives the deploy target something to render.

export default function Home() {
  return (
    <main className="scaffold">
      <h1>PlanFinder</h1>
      <p>Natural-language house-plan search — scaffold in place.</p>
      <p className="muted">
        Search UI, parse layer, and results grid land in subsequent modules.
      </p>
    </main>
  );
}
