export default function StorefrontHomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <section
        aria-labelledby="storefront-heading"
        className="w-full max-w-lg rounded-2xl border p-6 shadow-sm sm:p-8"
        style={{
          backgroundColor: "var(--okmart-surface)",
          borderColor: "var(--okmart-border)",
        }}
      >
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-semibold tracking-wide"
              style={{
                backgroundColor: "var(--okmart-primary)",
                color: "#ffffff",
              }}
            >
              OKmart Now
            </span>
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: "var(--okmart-secondary)",
                color: "var(--okmart-text)",
              }}
            >
              Customer Storefront
            </span>
          </div>
          <h1
            id="storefront-heading"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
            style={{ color: "var(--okmart-text)" }}
          >
            Grocery commerce platform
          </h1>
        </header>

        <p
          className="mt-4 text-sm leading-relaxed sm:text-base"
          style={{ color: "var(--okmart-muted)" }}
        >
          Development foundation ready
        </p>

        <footer
          className="mt-6 border-t pt-4 text-xs"
          style={{
            borderColor: "var(--okmart-border)",
            color: "var(--okmart-muted)",
          }}
        >
          DJP TECH · Port 3000
        </footer>
      </section>
    </main>
  );
}
