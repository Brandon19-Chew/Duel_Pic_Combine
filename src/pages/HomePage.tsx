import { Link } from "react-router-dom";
import { ArrowRight, Zap, Shield, Layers } from "lucide-react";
import { FEATURES } from "@/constants/config";
import Footer from "@/components/layout/Footer";
import heroImg from "@/assets/hero.jpg";

const ICON_MAP: Record<string, React.ReactNode> = {
  Upload: <Layers className="size-5" />,
  Layout: <Layers className="size-5" />,
  Download: <ArrowRight className="size-5" />,
  Zap: <Zap className="size-5" />,
};

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img src={heroImg} alt="" className="h-full w-full object-cover opacity-30" />
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(180deg, var(--bg-base) 0%, transparent 30%, transparent 70%, var(--bg-base) 100%)",
            }}
          />
        </div>

        {/* Decorative elements */}
        <div
          className="absolute top-1/4 -left-20 size-64 rounded-full blur-[100px]"
          style={{ background: "rgba(6, 214, 160, 0.12)" }}
        />
        <div
          className="absolute bottom-1/4 -right-20 size-64 rounded-full blur-[100px]"
          style={{ background: "rgba(255, 107, 107, 0.08)" }}
        />

        <div className="relative mx-auto max-w-5xl px-4 pb-20 pt-24 sm:px-6 sm:pt-32 sm:pb-28 text-center">
          <div className="animate-fade-in-up inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6" style={{ background: "rgba(6, 214, 160, 0.1)", border: "1px solid rgba(6, 214, 160, 0.2)" }}>
            <Zap className="size-3.5" style={{ color: "var(--color-primary)" }} />
            <span className="text-xs font-semibold" style={{ color: "var(--color-primary)" }}>
              100% Free · No Signup · Runs in Browser
            </span>
          </div>

          <h1
            className="animate-fade-in-up mx-auto max-w-3xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Combine Two Images
            <br />
            <span style={{ color: "var(--color-primary)" }}>Into One</span>
          </h1>

          <p
            className="animate-fade-in-up-delay mx-auto mt-5 max-w-xl text-base leading-relaxed sm:text-lg"
            style={{ color: "var(--text-subtle)" }}
          >
            Upload two pictures, pick your layout, and download the merged result instantly.
            Your images never leave your device.
          </p>

          <div className="animate-fade-in-up-delay-2 mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/combine"
              className="inline-flex items-center gap-2.5 rounded-xl px-7 py-3.5 text-base font-semibold transition-all duration-200 hover:scale-[1.02]"
              style={{
                background: "var(--color-primary)",
                color: "var(--bg-base)",
                boxShadow: "0 0 32px rgba(6, 214, 160, 0.25)",
              }}
            >
              Start Combining
              <ArrowRight className="size-5" />
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-medium transition-colors duration-200"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-subtle)",
                border: "1px solid var(--border-default)",
              }}
            >
              How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* Layout preview strip */}
      <section className="py-16 sm:py-20" style={{ background: "var(--bg-elevated)" }}>
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold sm:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
              Two Layout Options
            </h2>
            <p className="mt-2 text-sm" style={{ color: "var(--text-subtle)" }}>
              Place images side by side or stack them vertically.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Horizontal preview */}
            <div className="rounded-xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border-default)" }}>
              <div className="mb-3 flex items-center gap-2">
                <div className="size-2 rounded-full" style={{ background: "var(--color-primary)" }} />
                <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
                  Side by Side
                </span>
              </div>
              <div className="flex gap-2 rounded-lg p-3" style={{ background: "var(--bg-base)" }}>
                <div className="h-28 flex-1 rounded-md" style={{ background: "linear-gradient(135deg, rgba(6, 214, 160, 0.2), rgba(6, 214, 160, 0.05))", border: "1px dashed rgba(6, 214, 160, 0.3)" }} />
                <div className="h-28 flex-1 rounded-md" style={{ background: "linear-gradient(135deg, rgba(255, 107, 107, 0.2), rgba(255, 107, 107, 0.05))", border: "1px dashed rgba(255, 107, 107, 0.3)" }} />
              </div>
            </div>

            {/* Vertical preview */}
            <div className="rounded-xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border-default)" }}>
              <div className="mb-3 flex items-center gap-2">
                <div className="size-2 rounded-full" style={{ background: "var(--color-emphasis)" }} />
                <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
                  Stacked
                </span>
              </div>
              <div className="flex flex-col gap-2 rounded-lg p-3" style={{ background: "var(--bg-base)" }}>
                <div className="h-14 w-full rounded-md" style={{ background: "linear-gradient(135deg, rgba(6, 214, 160, 0.2), rgba(6, 214, 160, 0.05))", border: "1px dashed rgba(6, 214, 160, 0.3)" }} />
                <div className="h-14 w-full rounded-md" style={{ background: "linear-gradient(135deg, rgba(255, 107, 107, 0.2), rgba(255, 107, 107, 0.05))", border: "1px dashed rgba(255, 107, 107, 0.3)" }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold sm:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
              Why PicFuse?
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-xl p-5 transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-default)",
                }}
              >
                <div
                  className="mb-3 flex size-10 items-center justify-center rounded-lg"
                  style={{ background: "rgba(6, 214, 160, 0.1)", color: "var(--color-primary)" }}
                >
                  {ICON_MAP[feature.icon] || <Zap className="size-5" />}
                </div>
                <h3 className="mb-1 text-sm font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
                  {feature.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-subtle)" }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy banner */}
      <section className="py-12" style={{ background: "var(--bg-elevated)" }}>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <div className="inline-flex size-12 items-center justify-center rounded-xl mb-4" style={{ background: "rgba(6, 214, 160, 0.1)" }}>
            <Shield className="size-6" style={{ color: "var(--color-primary)" }} />
          </div>
          <h3 className="text-lg font-bold mb-2" style={{ fontFamily: "var(--font-heading)" }}>
            Your Privacy, Guaranteed
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-subtle)" }}>
            PicFuse processes everything directly in your browser using the HTML5 Canvas API.
            No uploads to any server. No data stored. No tracking. Just you and your images.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
            Ready to Combine?
          </h2>
          <p className="mt-2 text-sm" style={{ color: "var(--text-subtle)" }}>
            It only takes a few seconds. Upload, merge, download.
          </p>
          <Link
            to="/combine"
            className="mt-6 inline-flex items-center gap-2.5 rounded-xl px-7 py-3.5 text-base font-semibold transition-all duration-200 hover:scale-[1.02]"
            style={{
              background: "var(--color-primary)",
              color: "var(--bg-base)",
              boxShadow: "0 0 32px rgba(6, 214, 160, 0.25)",
            }}
          >
            Start Combining
            <ArrowRight className="size-5" />
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
}
