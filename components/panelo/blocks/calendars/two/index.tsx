"use client";

import { AppointmentsPage } from "./app";

/* -------------------------------------------------------------------------- */
/*  calendars/two preview: the appointment calendar in its app shell, a       */
/*  workspace sidebar beside the Scheduler with its docked waitlist. Live.    */
/* -------------------------------------------------------------------------- */

export { AppointmentsPage } from "./app";
export type { AppointmentsPageProps } from "./app";
export { FOOTER, LOCATIONS, NAV, Sidebar } from "./sidebar";
export type { Location, NavItem, NavSection } from "./sidebar";
export { Scheduler } from "./scheduler";
export type { SchedulerProps } from "./scheduler";
export { AppointmentCard, Avatar } from "./appointment-card";
export type { CardCtx } from "./appointment-card";
export { tabOf, WaitlistPanel } from "./waitlist";
export type { WaitlistTab } from "./waitlist";
export { customers, mondayOf, sampleAppointments, sampleHistory, sampleWaitlist, services, staff, STATUSES } from "./data";
export type {
  Appointment,
  ColorBy,
  Customer,
  HistoryEntry,
  Icon,
  Service,
  Staff,
  StatId,
  StatusDef,
  StatusKind,
  Tone,
  View,
  WaitlistEntry,
} from "./data";
export { defaultLabels, formatter } from "./lib";
export type { Format, SchedulerLabels } from "./lib";

export default function AppointmentsPreview({ credit = true }: { credit?: boolean }) {
  return <AppointmentsPage shortcuts credit={credit} />;
}
