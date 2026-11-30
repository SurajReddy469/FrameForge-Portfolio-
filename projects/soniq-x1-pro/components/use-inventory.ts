"use client";

import { useCallback, useEffect, useState } from "react";
import { getOperationsSnapshot, type OperationsStock } from "@/lib/operations";

export function useInventory() {
  const [stock, setStock] = useState<Record<string, OperationsStock> | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const snapshot = await getOperationsSnapshot();
      setStock(snapshot.stock);
    } catch {
      setStock((current) => current);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 15000);
    const onVisibility = () => {
      if (!document.hidden) void refresh();
    };
    window.addEventListener("soniq:inventory-updated", onVisibility);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("soniq:inventory-updated", onVisibility);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onVisibility);
    };
  }, [refresh]);

  return { stock, loading };
}
