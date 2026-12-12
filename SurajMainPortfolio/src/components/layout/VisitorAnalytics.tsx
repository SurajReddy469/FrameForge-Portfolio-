"use client";
import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";

export default function VisitorAnalytics() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      const destination = new URL(anchor.href);
      const project = destination.origin === location.origin && destination.pathname.match(/^\/work\/([\w-]+)$/);
      if (project) track("Project opened", { project: project[1] });
      const currentProject = location.pathname.match(/^\/work\/([\w-]+)$/);
      if (currentProject && destination.origin !== location.origin && destination.protocol === "https:" && anchor.closest("main")) {
        track("Project link clicked", { project: currentProject[1], destination: destination.hostname === "github.com" ? "source" : "demo" });
      }
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return <Analytics beforeSend={event => {
    const url = new URL(event.url);
    return { ...event, url: url.origin + url.pathname };
  }} />;
}
