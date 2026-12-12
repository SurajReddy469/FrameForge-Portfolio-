"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, Image as ImageIcon, Monitor, RotateCw, Smartphone, Tablet } from "lucide-react";
import ParallaxImage from "@/components/ui/ParallaxImage";
import styles from "./LiveSiteStage.module.css";

type Viewport = "100%" | "768px" | "390px";
type RouteMode = "main" | "admin";
type ViewMode = "live" | "cover";

type Props = {
  title: string;
  url?: string;
  adminUrl?: string;
  coverImage: string;
  coverAlt: string;
  embeddable?: boolean;
};

function isLocalUrl(target?: string) {
  return Boolean(target && /^https?:\/\/(localhost|127\.0\.0\.1)\b/i.test(target));
}

export default function LiveSiteStage({
  title,
  url,
  adminUrl,
  coverImage,
  coverAlt,
  embeddable = true,
}: Props) {
  const canEmbedConfig = Boolean(url) && embeddable;
  const [viewMode, setViewMode] = useState<ViewMode>(canEmbedConfig ? "live" : "cover");
  const [routeMode, setRouteMode] = useState<RouteMode>("main");
  const [viewport, setViewport] = useState<Viewport>("100%");
  const [reloadKey, setReloadKey] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [remoteLocalBlocked, setRemoteLocalBlocked] = useState(false);
  const reduce = useReducedMotion();
  const pillT = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 34 };

  const activeUrl = routeMode === "admin" && adminUrl ? adminUrl : url;

  useEffect(() => {
    if (!activeUrl) return;
    const host = window.location.hostname;
    const viewingLocally = host === "localhost" || host === "127.0.0.1";
    if (!viewingLocally && isLocalUrl(activeUrl)) {
      setRemoteLocalBlocked(true);
      setViewMode("cover");
    } else {
      setRemoteLocalBlocked(false);
    }
  }, [activeUrl]);

  useEffect(() => {
    setLoaded(false);
  }, [activeUrl, reloadKey, viewMode]);

  useEffect(() => {
    if (loaded || viewMode !== "live") return;
    const timer = window.setTimeout(() => setLoaded(true), 1200);
    return () => window.clearTimeout(timer);
  }, [loaded, viewMode, activeUrl, reloadKey]);

  if (!canEmbedConfig || !activeUrl || remoteLocalBlocked) {
    return (
      <section className={styles.wrap} aria-label={`${title} preview`}>
        <ParallaxImage src={coverImage} alt={coverAlt} ratio="16 / 9" sizes="100vw" priority />
        {remoteLocalBlocked && (
          <p className={styles.note}>
            This project runs with a local server backend; static preview shown for remote visitors.
          </p>
        )}
      </section>
    );
  }

  return (
    <section className={styles.wrap} aria-label={`${title} interactive live preview`}>
      <div className={styles.toolbar}>
        <div className={styles.leftGroup}>
          <div className={styles.segmented} role="group" aria-label="Preview mode">
            <button
              type="button"
              className={styles.segBtn}
              aria-pressed={viewMode === "live"}
              onClick={() => setViewMode("live")}
            >
              {viewMode === "live" && (
                <motion.span layoutId="stage-mode-bg" className={styles.segActiveBg} transition={pillT} aria-hidden="true" />
              )}
              <span className={styles.segLabel}>Live site</span>
            </button>
            <button
              type="button"
              className={styles.segBtn}
              aria-pressed={viewMode === "cover"}
              onClick={() => setViewMode("cover")}
            >
              {viewMode === "cover" && (
                <motion.span layoutId="stage-mode-bg" className={styles.segActiveBg} transition={pillT} aria-hidden="true" />
              )}
              <span className={styles.segLabel}>
                <ImageIcon size={14} strokeWidth={1.8} aria-hidden="true" />
                Cover
              </span>
            </button>
          </div>

          {viewMode === "live" && adminUrl && (
            <div className={styles.segmented} role="group" aria-label="Site route">
              <button
                type="button"
                className={styles.segBtn}
                aria-pressed={routeMode === "main"}
                onClick={() => setRouteMode("main")}
              >
                {routeMode === "main" && (
                  <motion.span layoutId="stage-route-bg" className={styles.segActiveBg} transition={pillT} aria-hidden="true" />
                )}
                <span className={styles.segLabel}>Storefront</span>
              </button>
              <button
                type="button"
                className={styles.segBtn}
                aria-pressed={routeMode === "admin"}
                onClick={() => setRouteMode("admin")}
              >
                {routeMode === "admin" && (
                  <motion.span layoutId="stage-route-bg" className={styles.segActiveBg} transition={pillT} aria-hidden="true" />
                )}
                <span className={styles.segLabel}>Admin</span>
              </button>
            </div>
          )}

          <span className={styles.urlReadout} title={activeUrl}>
            <span className={`${styles.dot} ${loaded || viewMode === "cover" ? styles.dotReady : ""}`} aria-hidden="true" />
            {activeUrl.replace(/^https?:\/\//, "")}
          </span>
        </div>

        <div className={styles.rightGroup}>
          {viewMode === "live" && (
            <div className={`${styles.segmented} ${styles.viewportGroup}`} role="group" aria-label="Viewport size">
              <button
                type="button"
                className={styles.segBtn}
                aria-pressed={viewport === "100%"}
                aria-label="Desktop viewport"
                onClick={() => setViewport("100%")}
              >
                {viewport === "100%" && (
                  <motion.span layoutId="stage-vp-bg" className={styles.segActiveBg} transition={pillT} aria-hidden="true" />
                )}
                <span className={styles.segLabel}>
                  <Monitor size={14} strokeWidth={1.8} aria-hidden="true" />
                  <span className={styles.vpLabel}>Desktop</span>
                </span>
              </button>
              <button
                type="button"
                className={styles.segBtn}
                aria-pressed={viewport === "768px"}
                aria-label="Tablet viewport"
                onClick={() => setViewport("768px")}
              >
                {viewport === "768px" && (
                  <motion.span layoutId="stage-vp-bg" className={styles.segActiveBg} transition={pillT} aria-hidden="true" />
                )}
                <span className={styles.segLabel}>
                  <Tablet size={14} strokeWidth={1.8} aria-hidden="true" />
                  <span className={styles.vpLabel}>Tablet</span>
                </span>
              </button>
              <button
                type="button"
                className={styles.segBtn}
                aria-pressed={viewport === "390px"}
                aria-label="Mobile viewport"
                onClick={() => setViewport("390px")}
              >
                {viewport === "390px" && (
                  <motion.span layoutId="stage-vp-bg" className={styles.segActiveBg} transition={pillT} aria-hidden="true" />
                )}
                <span className={styles.segLabel}>
                  <Smartphone size={14} strokeWidth={1.8} aria-hidden="true" />
                  <span className={styles.vpLabel}>Mobile</span>
                </span>
              </button>
            </div>
          )}

          {viewMode === "live" && (
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Reload live preview"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              <RotateCw size={15} strokeWidth={1.8} aria-hidden="true" />
            </button>
          )}

          <a
            href={activeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.openBtn}
          >
            Open tab
            <ExternalLink size={14} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </div>
      </div>

      {viewMode === "cover" ? (
        <ParallaxImage src={coverImage} alt={coverAlt} ratio="16 / 9" sizes="100vw" priority />
      ) : (
        <div className={styles.stage} data-lenis-prevent>
          <div className={`${styles.backdrop} ${loaded ? styles.backdropDone : ""}`} aria-hidden="true">
            <Image
              src={coverImage}
              alt=""
              fill
              sizes="100vw"
              priority
              className={styles.backdropImg}
            />
            <div className={styles.loadingPill}>Loading interactive preview…</div>
          </div>
          <div className={styles.frameShell} data-device={viewport !== "100%"} style={{ width: viewport }}>
            <iframe
              key={`${activeUrl}-${reloadKey}`}
              src={activeUrl}
              title={`${title} live interactive preview`}
              className={styles.iframe}
              loading="eager"
              onLoad={() => setLoaded(true)}
            />
          </div>
        </div>
      )}
    </section>
  );
}
