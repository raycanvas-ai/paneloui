"use client";

import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { Menu as MenuIcon, PanelLeftOpen } from "@keyline-icons/react";

import { useMedia } from "@/components/panelo/hooks/use-media";
import { cn } from "@/components/panelo/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "@/components/panelo/ui/sheet";

import { accentVars, DEFAULT_ACCENT, defaultLabels, focusRing, formatter, pressSmall, travel } from "./lib";
import { Scheduler, type SchedulerProps } from "./scheduler";
import { LOCATIONS, type Location, type NavItem, type NavSection, Sidebar } from "./sidebar";

/* -------------------------------------------------------------------------- */
/*  The appointment calendar in its app shell: the studio's sidebar on the    */
/*  page ground, then the Scheduler on a card sheet. From 1024px the sidebar  */
/*  is a 248px column that folds away; below that it is a drawer opened from  */
/*  the Scheduler's header. Every Scheduler prop passes straight through.     */
/* -------------------------------------------------------------------------- */

export type AppointmentsPageProps = SchedulerProps & {
  nav?: NavSection[];
  footer?: NavItem[];
  locations?: Location[];
  defaultLocation?: string;
  onLocationChange?: (id: string) => void;
  /** The id of the page you're on (default `appointment`). */
  defaultNav?: string;
  onNavigate?: (id: string) => void;
  /** The "Built with Panelo" link in the sidebar (default on). */
  credit?: boolean;
};

const iconButton = cn(
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground [&_svg]:size-[18px]",
  pressSmall,
  focusRing,
);

export function AppointmentsPage({
  nav,
  footer,
  locations = LOCATIONS,
  defaultLocation,
  onLocationChange,
  defaultNav = "appointment",
  onNavigate,
  waitlistPanel = "open",
  shortcuts = true,
  headerStart,
  credit,
  className,
  ...scheduler
}: AppointmentsPageProps) {
  const [location, setLocation] = useState(defaultLocation ?? locations[0]?.id ?? "");
  const [current, setCurrent] = useState(defaultNav);
  const [drawer, setDrawer] = useState(false);
  const [rail, setRail] = useState(true);
  const hideRef = useRef<HTMLButtonElement>(null);
  const showRef = useRef<HTMLButtonElement>(null);
  // Layout is CSS (`hidden lg:flex`); this only closes the drawer once the column takes over.
  const desktop = useMedia("(min-width: 1024px)");
  useEffect(() => {
    if (desktop) setDrawer(false);
  }, [desktop]);

  // The fold button is about to go inert (or the show button to vanish): hand focus to the other one.
  const fold = (open: boolean) => {
    setRail(open);
    requestAnimationFrame(() => (open ? hideRef : showRef).current?.focus());
  };
  const changeLocation = (id: string) => {
    setLocation(id);
    onLocationChange?.(id);
  };
  const navigate = (id: string) => {
    setCurrent(id);
    setDrawer(false);
    onNavigate?.(id);
  };
  const L = { ...defaultLabels, ...scheduler.labels };
  const fmt = useMemo(
    () => formatter(scheduler.locale, scheduler.currency, scheduler.hour12),
    [scheduler.locale, scheduler.currency, scheduler.hour12],
  );
  const sidebar = {
    nav,
    footer,
    locations,
    location,
    onLocation: changeLocation,
    current,
    onNavigate: navigate,
    labels: L,
    fmt,
    credit,
  };

  return (
    // The root carries the accent too, so the sidebar (a sibling of the Scheduler) reads the same --ap-accent.
    <div
      style={accentVars(scheduler.accent ?? DEFAULT_ACCENT) as CSSProperties}
      // Keyboard actions are instant across the shell too (Hide / Show sidebar), not only inside the Scheduler.
      onKeyDownCapture={(e) => (e.currentTarget.dataset.kbd = "")}
      onPointerDownCapture={(e) => delete e.currentTarget.dataset.kbd}
      className={cn(
        "flex h-svh overflow-hidden bg-background font-sans text-foreground antialiased [&:dir(rtl)]:[--dir:-1] data-kbd:**:transition-none!",
        className,
      )}
    >
      {/* The column folds to zero width rather than unmounting; its content keeps 248px so labels never re-wrap mid-fold. */}
      <div
        inert={!rail}
        className={cn(
          "hidden shrink-0 overflow-hidden transition-[width] lg:flex",
          travel,
          rail ? "w-[248px]" : "w-0 duration-250",
        )}
      >
        <Sidebar {...sidebar} onFold={() => fold(false)} foldRef={hideRef} className="shrink-0" />
      </div>

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col overflow-hidden bg-card transition-[margin] lg:my-1.5 lg:me-1.5 lg:rounded-xl lg:ring-1 lg:ring-border/70",
          travel,
          !rail && "duration-250 lg:ms-1.5",
        )}
      >
        <Scheduler
          {...scheduler}
          waitlistPanel={waitlistPanel}
          shortcuts={shortcuts}
          className="min-h-0 flex-1"
          headerStart={
            <>
              <button
                type="button"
                aria-label={L.openNavigation}
                aria-haspopup="dialog"
                onClick={() => setDrawer(true)}
                className={cn(iconButton, "-ms-1 lg:hidden")}
              >
                <MenuIcon aria-hidden />
              </button>
              {/* Grows in where the column folded away, and takes focus from the button that hid it. */}
              <button
                ref={showRef}
                type="button"
                aria-label={L.showSidebar}
                aria-hidden={rail}
                tabIndex={rail ? -1 : 0}
                onClick={() => fold(true)}
                className={cn(
                  iconButton,
                  "-ms-1 transition-[opacity,scale,width,margin,background-color,color] max-lg:hidden",
                  travel,
                  rail ? "pointer-events-none -me-2 w-0 scale-75 opacity-0" : "opacity-100",
                )}
              >
                <PanelLeftOpen aria-hidden className="rtl:-scale-x-100" />
              </button>
              {headerStart}
            </>
          }
        />
      </div>

      <Sheet side="left" open={drawer} onOpenChange={setDrawer}>
        <SheetContent className="w-[280px] max-w-[85vw] bg-background">
          <SheetTitle className="sr-only">{L.navigation}</SheetTitle>
          <Sidebar {...sidebar} onClose={() => setDrawer(false)} className="w-full" />
        </SheetContent>
      </Sheet>
    </div>
  );
}
