/* PRD 11.7: API version stages and migration states (client-safe) */
export const MIGRATION_STATUSES = ["Not started", "In progress", "Testing", "Ready"] as const;
export const STAGE_LABEL: Record<string, string> = { upcoming: "Upcoming", current: "Current", previous: "Previous" };
