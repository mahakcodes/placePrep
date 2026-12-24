export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen gap-6 p-4 bg-background text-foreground">
      <h1 className="text-[28px] font-500 tracking-tight">Token check</h1>
      <p className="text-[16px] text-foreground-2">Body text in the foreground-2 token.</p>
      <p className="text-[13px] text-foreground-3">Muted helper text in the foreground-3 token.</p>
      <div className="flex items-center gap-4">
        <button className="flex items-center justify-center px-4 py-2 text-[16px] font-500 bg-primary text-primary-foreground">
          Primary
        </button>
        <button className="flex items-center justify-center px-4 py-2 text-[16px] font-500 border border-primary text-primary bg-transparent">
          Secondary
        </button>
        <button className="flex items-center justify-center px-4 py-2 text-[16px] font-500 text-foreground underline-offset-4 hover:underline">
          Ghost
        </button>
      </div>
      <section className="flex flex-col gap-4">
        <p className="text-[16px] text-foreground-2">Surface card</p>
        <div className="flex items-center justify-center px-6 py-4 rounded-none bg-surface border border-hairline">
          <p className="text-[16px] text-foreground">Flat surface card, 1px hairline border, no shadow.</p>
        </div>
        <p className="text-[16px] text-foreground-2">Heat scale</p>
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((level) => (
            <div
              key={level}
              className={`w-12 h-12 rounded-none border border-hairline bg-heat-${level} flex items-center justify-center text-[13px] font-500`}
            >
              heat-{level}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
