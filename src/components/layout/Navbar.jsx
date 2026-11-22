// The top bar: logo, links of the current role, notifications, language and the user menu.
// On small screens the links move into a side menu (Sheet).
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LogOut, Menu, UserRound } from "lucide-react";

import logo from "@/assets/logo.png";
import { useAuth, homeOf } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import NotificationBell from "./NotificationBell";
import LanguageToggle from "./LanguageToggle";

// The links of each role (the label is a translation key)
const linksByRole = {
  visitor: [
    { to: "/", label: "nav.home", end: true },
    { to: "/search", label: "nav.findDoctor" },
  ],
  patient: [
    { to: "/search", label: "nav.findDoctor" },
    { to: "/my-appointments", label: "nav.myAppointments" },
    { to: "/my-records", label: "nav.myRecords" },
  ],
  doctor: [
    { to: "/doctor", label: "nav.dashboard", end: true },
    { to: "/doctor/schedule", label: "nav.schedule" },
    { to: "/doctor/clinic", label: "nav.clinic" },
    { to: "/doctor/reports", label: "nav.reports" },
  ],
  admin: [
    { to: "/admin", label: "nav.statistics", end: true },
    { to: "/admin/doctors", label: "nav.doctors" },
    { to: "/admin/patients", label: "nav.patients" },
    { to: "/admin/specialties", label: "nav.specialties" },
  ],
};

export default function Navbar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = linksByRole[user?.role || "visitor"];

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate("/");
  }

  // Style of a link: blue when it is the current page
  const linkClass = ({ isActive }) =>
    cn(
      "rounded-md px-3 py-2 text-sm font-semibold transition-colors",
      isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    );

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        {/* Logo: goes to the home page of the role */}
        <Link to={user ? homeOf[user.role] : "/"} className="shrink-0" aria-label="Clinical">
          <img src={logo} alt="Clinical" className="h-11 w-auto" />
        </Link>

        {/* Links (large screens) */}
        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {t(link.label)}
            </NavLink>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1">
          {user && <NotificationBell />}
          <LanguageToggle className="hidden sm:inline-flex" />

          {/* Visitor: log in / sign up */}
          {!user && (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost">
                <Link to="/login">{t("nav.login")}</Link>
              </Button>
              <Button asChild>
                <Link to="/register">{t("nav.register")}</Link>
              </Button>
            </div>
          )}

          {/* Logged in: user menu (large screens) */}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="hidden gap-2 md:inline-flex">
                  <span className="flex size-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-32 truncate">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="truncate">{user.name}</p>
                  <p className="truncate text-xs font-normal text-slate-500">{t(`roles.${user.role}`)}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate("/profile")}>
                  <UserRound /> {t("nav.profile")}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onSelect={handleLogout}>
                  <LogOut /> {t("nav.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Small screens: menu button */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label={t("nav.menu")}>
                <Menu className="size-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>{user ? user.name : t("nav.menu")}</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    className={(state) => cn(linkClass(state), "py-3 text-base")}
                    onClick={() => setMenuOpen(false)}
                  >
                    {t(link.label)}
                  </NavLink>
                ))}
                {user && (
                  <NavLink to="/profile" className={(state) => cn(linkClass(state), "py-3 text-base")} onClick={() => setMenuOpen(false)}>
                    {t("nav.profile")}
                  </NavLink>
                )}
              </nav>
              <div className="mt-auto flex flex-col gap-2 p-4">
                <LanguageToggle className="w-full justify-center border" />
                {user ? (
                  <Button variant="outline" onClick={handleLogout}>
                    <LogOut /> {t("nav.logout")}
                  </Button>
                ) : (
                  <>
                    <Button asChild variant="outline" onClick={() => setMenuOpen(false)}>
                      <Link to="/login">{t("nav.login")}</Link>
                    </Button>
                    <Button asChild onClick={() => setMenuOpen(false)}>
                      <Link to="/register">{t("nav.register")}</Link>
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
