import { Link } from "react-router-dom";
import { Upload, Columns2, Download, ArrowRight, CheckCircle2 } from "lucide-react";
import Footer from "@/components/layout/Footer";

const STEPS = [
  {
    number: "01",
    icon: <Upload className="size-6" />,
    title: "Upload Two Images",
    description:
      "Drag and drop or click to browse. Supports JPG, PNG, WebP, and more. Any size works — we auto-scale to match.",
    color: "var(--color-primary)",
  },
  {
    number: "02",
    icon: <Columns2 className="size-6" />,
    title: "Choose Your Layout",
    description:
      "Pick side by side (horizontal) or stacked (vertical). Adjust the gap between images and the background color.",
    color: "var(--semantic-info)",
  },
  {
    number: "03",
    icon: <Download className="size-6" />,
    title: "Download the Result",
    description:
      "Hit download to save your merged image. PNG for transparent backgrounds, high-quality JPG otherwise.",
    color: "var(--color-emphasis)",
  },
];

const FAQS = [
  {
    q: "What image formats are supported?",
    a: "JPG, PNG, WebP, GIF, BMP, and SVG. Basically any image your browser can display.",
  },
  {
    q: "Is there a file size limit?",
    a: "No hard limit. Since everything runs in your browser, very large images (10MB+) may take a moment to process.",
  },
  {
    q: "Are my images uploaded anywhere?",
    a: "No. All processing happens locally in your browser. Your images never leave your device.",
  },
  {
    q: "Can I combine more than two images?",
    a: "Currently PicFuse combines exactly two images at a time. You can combine the result with another image for multi-image merges.",
  },
  {
    q: "What about transparent backgrounds?",
    a: 'Choose "Transparent" in the background color options. The output will be a PNG with transparency.',
  },
  {
    q: "Will my images be cropped?",
    a: "No cropping. Images are scaled proportionally to match heights (horizontal) or widths (vertical), preserving full content.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Header */}
        <div className="mb-14 text-center animate-fade-in-up">
          <h1 className="text-3xl font-bold sm:text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
            How It Works
          </h1>
          <p className="mt-3 text-base" style={{ color: "var(--text-subtle)" }}>
            Three simple steps to combine your images. No account needed.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div
              key={step.number}
              className="relative rounded-xl p-6 animate-fade-in-up"
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-default)",
                animationDelay: `${i * 0.12}s`,
                animationFillMode: "backwards",
              }}
            >
              <span
                className="absolute -top-3 right-4 text-5xl font-black"
                style={{ color: step.color, opacity: 0.08, fontFamily: "var(--font-heading)" }}
              >
                {step.number}
              </span>
              <div
                className="mb-4 inline-flex size-12 items-center justify-center rounded-xl"
                style={{ background: `${step.color}15`, color: step.color }}
              >
                {step.icon}
              </div>
              <h3 className="mb-2 text-lg font-bold" style={{ fontFamily: "var(--font-heading)" }}>
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-subtle)" }}>
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-20">
          <h2 className="mb-8 text-center text-2xl font-bold sm:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {FAQS.map((faq) => (
              <div
                key={faq.q}
                className="rounded-xl p-5"
                style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-default)" }}
              >
                <div className="mb-2 flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" style={{ color: "var(--color-primary)" }} />
                  <h4 className="text-sm font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
                    {faq.q}
                  </h4>
                </div>
                <p className="pl-6.5 text-sm leading-relaxed" style={{ color: "var(--text-subtle)" }}>
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Link
            to="/combine"
            className="inline-flex items-center gap-2.5 rounded-xl px-7 py-3.5 text-base font-semibold transition-all duration-200 hover:scale-[1.02]"
            style={{
              background: "var(--color-primary)",
              color: "var(--bg-base)",
              boxShadow: "0 0 32px rgba(6, 214, 160, 0.25)",
            }}
          >
            Try It Now
            <ArrowRight className="size-5" />
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
}
