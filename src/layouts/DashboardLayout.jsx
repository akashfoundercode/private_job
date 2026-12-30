import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bell, Calendar, Check, ChevronDown, LogOut, Menu, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import { MENU_ITEMS, ROUTES } from '../constants/routes';
import useAuth from '../hooks/useAuth';
import logo from '../assets/logos/PrivateJob Logo.png';

const MONTHS = ['Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026', 'Jan 2027'];

const itemClass = 'flex items-center gap-3 rounded-md px-3 py-2 text-[15px] font-semibold transition';

export default function DashboardLayout() {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('Dec 2026');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const calendarRef = useRef(null);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const title = MENU_ITEMS.find((item) => item.path === pathname)?.label;

  useEffect(() => {
    const timer = setTimeout(() => setInitialLoading(false), 2700);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const sidebarContent = (
    <>
      <div className="relative bg-white px-3 py-2">
        <img src={logo} alt="PrivateJob" className="mx-auto h-28 w-auto object-contain lg:h-36" />
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="absolute right-2 top-2 rounded-md p-1.5 text-neutral-700 hover:bg-neutral-100 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>
      <nav className="flex flex-1 flex-col justify-between overflow-y-auto p-3">
        <div className="flex flex-1 flex-col justify-between gap-1">
          {MENU_ITEMS.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === ROUTES.DASHBOARD}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `${itemClass} ${isActive ? 'bg-accent text-neutral-900' : 'hover:bg-white/10'}`
              }
            >
              <Icon size={20} className="shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </div>
        <div className="mt-3 border-t border-white/30 pt-3">
          <button
            className={`${itemClass} w-full cursor-pointer hover:bg-white/10`}
            onClick={logout}
          >
            <LogOut size={20} className="shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </nav>
    </>
  );

  return (
    <div className="flex min-h-dvh bg-page">
      {initialLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
          <Loader label="Loading dashboard…" />
        </div>
      )}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-sidebar text-white transition-transform duration-200 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
      {desktopOpen && (
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar text-white lg:flex">
          {sidebarContent}
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-white px-3 sm:h-16 sm:gap-4 sm:px-5">
          <button
            type="button"
            aria-label="Toggle mobile menu"
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-1.5 hover:bg-neutral-100 lg:hidden"
          >
            <Menu size={22} />
          </button>
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setDesktopOpen(!desktopOpen)}
            className="hidden rounded-md p-1.5 hover:bg-neutral-100 lg:inline-flex"
          >
            <Menu size={22} />
          </button>
          <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="relative" ref={calendarRef}>
              <button
                type="button"
                onClick={() => setCalendarOpen((v) => !v)}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-page px-2.5 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-primary/40 hover:bg-primary-light/40 hover:text-primary sm:gap-2 sm:px-3 sm:text-sm"
              >
                <Calendar size={16} className="text-primary" />
                <span>{selectedMonth}</span>
                <ChevronDown size={14} className={`text-muted transition-transform ${calendarOpen ? 'rotate-180' : ''}`} />
              </button>
              {calendarOpen && (
                <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-xl">
                  {MONTHS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setSelectedMonth(m);
                        setCalendarOpen(false);
                        toast.success(`Selected ${m}`);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition sm:text-sm ${
                        selectedMonth === m ? 'bg-primary-light text-primary' : 'text-neutral-800 hover:bg-page'
                      }`}
                    >
                      <span>{m}</span>
                      {selectedMonth === m && <Check size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              aria-label="Notifications"
              className="relative cursor-pointer rounded-lg p-2 text-neutral-700 transition hover:bg-neutral-100"
            >
              <Bell size={20} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
            </button>
            <div className="flex items-center gap-2.5 border-l border-line pl-2.5 sm:pl-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white ring-2 ring-primary-light sm:h-9 sm:w-9 sm:text-sm">
                {(user?.name?.[0] || 'A').toUpperCase()}
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-semibold capitalize text-neutral-900">{user?.name || 'Admin'}</p>
                <p className="text-[11px] text-muted">Administrator</p>
              </div>
              <span className="text-xs font-semibold capitalize text-neutral-900 sm:hidden">{user?.name || 'Admin'}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-3 sm:p-4 lg:p-6">
          <div key={pathname} className="pj-page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
