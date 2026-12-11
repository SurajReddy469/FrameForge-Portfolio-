"use client";

import { useEffect, useState } from "react";
import MagneticButton from "@/components/ui/MagneticButton";
import styles from "@/app/work/[slug]/project.module.css";

type Props = {
  link?: string;
  adminLink?: string;
  repo?: string;
  embeddable?: boolean;
};

function isLocalUrl(target?: string) {
  return Boolean(target && /^https?:\/\/(localhost|127\.0\.0\.1)\b/i.test(target));
}

export default function ProjectActionLinks({ link, adminLink, repo, embeddable = true }: Props) {
  const [viewingLocally, setViewingLocally] = useState(false);

  useEffect(() => {
    const host = window.location.hostname;
    setViewingLocally(host === "localhost" || host === "127.0.0.1");
  }, []);

  const linkIsLocal = isLocalUrl(link);
  const adminIsLocal = isLocalUrl(adminLink);

  const showLiveButton = Boolean(link) && (!linkIsLocal || viewingLocally) && !embeddable;
  const showLocalLaunchButtons = Boolean(link && linkIsLocal && viewingLocally);
  const showAdminButton = Boolean(adminLink) && (!adminIsLocal || viewingLocally) && (!embeddable || linkIsLocal);
  const showButtons = showLiveButton || showLocalLaunchButtons || showAdminButton || Boolean(repo);

  const remoteLocalOnly = Boolean((linkIsLocal || adminIsLocal) && !viewingLocally);

  if (!showButtons && !remoteLocalOnly && !linkIsLocal) return null;

  return (
    <div className={styles.linkBlock}>
      {showButtons && (
        <div className={styles.links}>
          {(showLiveButton || showLocalLaunchButtons) && link && (
            <MagneticButton href={link} variant="dark" shape="pill">
              {linkIsLocal ? "Local preview" : "Live site"}
            </MagneticButton>
          )}
          {showAdminButton && adminLink && (
            <MagneticButton href={adminLink} variant="outline" shape="pill">
              {adminIsLocal ? "Local admin" : "Admin console"}
            </MagneticButton>
          )}
          {repo && (
            <MagneticButton href={repo} variant={showLiveButton || showLocalLaunchButtons ? "outline" : "dark"} shape="pill">
              Source code
            </MagneticButton>
          )}
        </div>
      )}

      {remoteLocalOnly && (
        <p className={styles.localHint}>
          Runs with a local database backend on the workspace server; static preview and highlights shown below.
        </p>
      )}
      {!remoteLocalOnly && (linkIsLocal || adminIsLocal) && (
        <p className={styles.localHint}>
          Local workspace routes open when the companion server is running on this machine.
        </p>
      )}
    </div>
  );
}
