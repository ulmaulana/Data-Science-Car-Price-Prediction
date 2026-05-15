export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/92 backdrop-blur">
      <div className="container-shell flex h-16 items-center justify-between md:h-[72px]">
        <a href="#" className="flex items-center gap-3 font-semibold tracking-wide">
          <span className="h-3 w-3 bg-primary" aria-hidden="true" />
          <span>AutoPrice AI</span>
        </a>
        <nav className="hidden items-center gap-8 text-[13px] font-semibold uppercase tracking-[0.065em] text-body md:flex">
          <a className="transition hover:text-white" href="#predict">
            Predict
          </a>
          <a className="transition hover:text-white" href="#recommendation">
            Recommendation
          </a>
          <a className="transition hover:text-white" href="#analytics">
            Analytics
          </a>
          <a className="transition hover:text-white" href="#model">
            Model
          </a>
        </nav>
        <a
          href="#predict"
          className="border border-primary bg-primary px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] transition hover:bg-primaryActive"
        >
          Start
        </a>
      </div>
    </header>
  );
}
