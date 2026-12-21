import { Bangers, Kalam, Luckiest_Guy } from "next/font/google";

export const bangers = Bangers({ weight: "400", subsets: ["latin"] });
export const kalam = Kalam({ weight: ["400", "700"], subsets: ["latin"] });
export const luckiest = Luckiest_Guy({ weight: "400", subsets: ["latin"] });

// Comic primaries, cycled through the case-file tiles.
export const TILE_COLORS = ["#e63946", "#1d4ed8", "#f5b700", "#16a34a", "#7c3aed", "#f97316"];

export const tileColor = (index: number) => TILE_COLORS[index % TILE_COLORS.length];

// Rubber-stamp colour and wording for each project status.
export const STATUS_STAMP: Record<string, { label: string; color: string }> = {
    COMPLETED: { label: "CASE CLOSED", color: "#d62828" },
    RUNNING: { label: "IN PROGRESS", color: "#15803d" },
    LIVE: { label: "LIVE!", color: "#1d4ed8" },
    ARCHIVED: { label: "ARCHIVED", color: "#4b5563" },
};

export const stampFor = (status: string) => STATUS_STAMP[status] ?? { label: status, color: "#111827" };
