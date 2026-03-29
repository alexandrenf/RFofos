"use client";

import { useEffect } from "react";
import type { SavedLink } from "@/lib/personalization";
import { pushRecent } from "@/lib/personalization";

type RecentTrackerProps = {
  item: SavedLink;
};

export function RecentTracker({ item }: RecentTrackerProps) {
  useEffect(() => {
    pushRecent(item);
  }, [item]);

  return null;
}
