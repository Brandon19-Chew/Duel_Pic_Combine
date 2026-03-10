import { Link } from "react-router-dom";
import { Combine } from "lucide-react";

export default function Footer() {
  return (
    <footer
      className="border-t py-10"
      style={{ borderColor: "var(--border-default)", background: "var(--bg-elevated)" }}
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 sm:flex-row sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <Combine className="size-4" style={{ color: "var(--color-primary)" }} />
          <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-heading)", color: "var(--text-default)" }}>
            PicFuse
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/combine" className="text-sm transition-colors" style={{ color: "var(--text-muted)" }}>
            Combine
          </Link>
          <Link to="/how-it-works" className="text-sm transition-colors" style={{ color: "var(--text-muted)" }}>
            How It Works
          </Link>
        </div>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          100% client-side. Your images never leave your browser.
        </p>
      </div>
    </footer>
  );
}
