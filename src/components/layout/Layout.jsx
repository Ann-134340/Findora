import { useState } from "react";
import { Outlet, Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/context/AuthContext";
import ChatPanel from "../../features/messages/components/ChatPanel";
import NotificationBell from "./NotificationBell";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/browse", label: "Browse Items" },
  { to: "/report", label: "Report Item" },
];

export default function Layout() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/login");
  };

  const linkClasses = ({ isActive }) =>
    `block rounded-lg px-4 py-2.5 text-[15px] font-medium transition ${
      isActive
        ? "bg-secondary-light font-semibold text-secondary"
        : "text-gray-700 hover:bg-secondary-light hover:text-primary"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      {/* ===== Navbar (design from Project B, auth state from Project A) ===== */}
      <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm2">
        <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between gap-4 px-6">
          <Link to="/" className="flex items-center gap-2.5 font-head">
            <img src="/img/logo.svg" alt="Findora logo" className="h-9 w-9" />
            <span className="text-[22px] font-bold text-primary">
              Fin<b className="text-secondary">dora</b>
            </span>
          </Link>

          {/* Mobile drawer wrapper + desktop inline nav (single flow on mobile) */}
          <div
            className={`${
              menuOpen
                ? "max-md:absolute max-md:inset-x-0 max-md:top-[72px] max-md:max-h-[calc(100vh-72px)] max-md:flex max-md:flex-col max-md:overflow-y-auto max-md:bg-white max-md:pb-5 max-md:shadow-md2"
                : ""
            } md:contents`}
          >
            <ul
              className={`${
                menuOpen ? "flex" : "hidden"
              } max-md:flex-col max-md:px-6 max-md:pt-5 md:flex md:flex-row md:items-center md:gap-1.5`}
            >
              {navLinks.map((link) => (
                <li key={link.to} className="w-full md:w-auto">
                  <NavLink to={link.to} className={linkClasses} end={link.to === "/"}
                    onClick={() => setMenuOpen(false)}>
                    {link.label}
                  </NavLink>
                </li>
              ))}
              {currentUser && (
                <li className="w-full md:hidden">
                  <NavLink to="/dashboard" className={linkClasses} onClick={() => setMenuOpen(false)}>
                    Dashboard
                  </NavLink>
                </li>
              )}
            </ul>

            {/* Section divider + auth/actions row */}
            <div
              className={`${
                menuOpen ? "flex" : "hidden"
              } max-md:mx-6 max-md:mt-4 max-md:flex-col max-md:items-stretch max-md:gap-2.5 max-md:border-t max-md:border-gray-200 max-md:pt-5 md:flex md:flex-row md:items-center md:gap-2.5`}
            >
              {currentUser ? (
                <>
                  <Link to="/dashboard" className="hidden rounded-btn border-2 border-primary bg-transparent px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white md:inline-flex">
                    Dashboard
                  </Link>
                  <div className="max-md:hidden">
                    <NotificationBell />
                  </div>
                  <button
                    onClick={handleLogout}
                    className="rounded-btn bg-secondary px-4 py-2 text-sm font-semibold text-white transition hover:bg-secondary-dark max-md:w-full"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="rounded-btn border-2 border-primary bg-transparent px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white max-md:w-full max-md:text-center" onClick={() => setMenuOpen(false)}>
                    Login
                  </Link>
                  <Link to="/register" className="rounded-btn bg-secondary px-4 py-2 text-sm font-semibold text-white transition hover:bg-secondary-dark max-md:w-full max-md:text-center" onClick={() => setMenuOpen(false)}>
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Hamburger (mobile) */}
          <button
            className="rounded-lg p-2 hover:bg-secondary-light md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuOpen ? (
                <>
                  <line x1="5" y1="5" x2="19" y2="19" />
                  <line x1="19" y1="5" x2="5" y2="19" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>
      </nav>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Floating messages panel (signed-in users only) */}
      <ChatPanel />

      {/* ===== Footer (from Project B) ===== */}
      <footer className="mt-20 bg-primary px-0 pb-0 pt-14 text-white/75">
        <div className="mx-auto max-w-[1180px] px-6">
          <div className="grid grid-cols-1 gap-9 pb-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <a href="/" className="flex items-center gap-2.5 font-head">
                <img src="/img/logo.svg" alt="Findora logo" className="h-9 w-9" />
                <span className="text-[22px] font-bold text-white">
                  Fin<b className="text-secondary">dora</b>
                </span>
              </a>
              <p className="mt-3.5 max-w-[300px] text-[14.5px]">
                Findora is the university found-item reporting platform for
                Universiti Malaysia Kelantan, Pengkalan Chepa. Share found
                belongings and help things return home.
              </p>
            </div>
            <div>
              <h4 className="mb-4 text-[15px] font-semibold text-white">Quick Links</h4>
              <ul className="flex flex-col gap-2.5 text-[14.5px]">
                <li><Link to="/" className="transition hover:text-accent">Home</Link></li>
                <li><Link to="/browse" className="transition hover:text-accent">Browse Items</Link></li>
                <li><Link to="/report" className="transition hover:text-accent">Report Item</Link></li>
                <li><Link to="/login" className="transition hover:text-accent">Login</Link></li>
                <li><Link to="/register" className="transition hover:text-accent">Register</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 text-[15px] font-semibold text-white">Support</h4>
              <ul className="flex flex-col gap-2.5 text-[14.5px]">
                <li><Link to="/browse" className="transition hover:text-accent">Found Items</Link></li>
                <li><Link to="/report" className="transition hover:text-accent">Report an Item</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 text-[15px] font-semibold text-white">Platform Information</h4>
              <ul className="flex flex-col gap-2.5 text-[14.5px]">
                <li className="flex items-start gap-2.5">Student Project</li>
                <li className="flex items-start gap-2.5">Universiti Malaysia Kelantan</li>
                <li className="flex items-start gap-2.5">s24a0486@siswa.umk.edu.my</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 py-5 text-center text-[13.5px]">
            © {new Date().getFullYear()} <b className="text-white">Findora</b> – University
            Found Item Reporting Platform. A student project for UMK Pengkalan Chepa.
          </div>
        </div>
      </footer>
    </div>
  );
}
