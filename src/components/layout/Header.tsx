import { Link, useLocation } from "react-router-dom";
import { Combine } from "lucide-react";

export default function Header() {
  const { pathname } = useLocation();

  return (
    <header
      className="sticky top-0 z-50 border-b backdrop-blur-md"
      style={{
        background: "var(--bg-overlay)",
        borderColor: "var(--border-default)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div
            className="flex size-9 items-center justify-center rounded-lg"
            style={{ background: "var(--color-primary)", boxShadow: "var(--glow-primary)" }}
          >
            <Combine className="size-5" style={{ color: "var(--bg-base)" }} />
          </div>
          <span
            className="text-xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-heading)", color: "var(--text-default)" }}
          >
            PicFuse
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <NavLink to="/" active={pathname === "/"}>
            Home
          </NavLink>
          <NavLink to="/combine" active={pathname === "/combine"}>
            Combine
          </NavLink>
          <NavLink to="/how-it-works" active={pathname === "/how-it-works"}>
            How It Works
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

function NavLink({
  to,
  active,
  children,
}: {
  to: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className="rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-200"
      style={{
        color: active ? "var(--color-primary)" : "var(--text-subtle)",
        background: active ? "rgba(6, 214, 160, 0.08)" : "transparent",
      }}
    >
      {children}
    </Link>
  );
}
