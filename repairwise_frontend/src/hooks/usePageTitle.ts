import { useEffect } from "react";

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title ? `${title} — RepairWise` : "RepairWise — Repair smarter. Waste less.";
  }, [title]);
}
