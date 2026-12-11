"use client";

import { useLayoutEffect } from "react";
import { markIntroDone } from "@/lib/intro";

export default function Preloader() {
  useLayoutEffect(() => {
    markIntroDone();
  }, []);

  return null;
}
