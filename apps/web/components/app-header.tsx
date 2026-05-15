import Image from "next/image";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/92 backdrop-blur">
      <div className="container-shell flex h-16 items-center justify-between md:h-[72px]">
        <a
          href="#"
          aria-label="Car Value Intelligence home"
          className="group inline-flex items-center gap-3 transition"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center border border-hairline bg-canvasDeep transition group-hover:border-primary/70">
            <Image
              src="/logo/logo-mark.png"
              alt=""
              width={40}
              height={40}
              priority
              className="h-9 w-9 transition-transform duration-300 group-hover:scale-105 md:h-10 md:w-10"
            />
          </span>
          <span className="text-sm font-semibold tracking-wide text-white md:text-base">Car Value Intelligence</span>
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
