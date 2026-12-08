"use client";

import React, { useMemo } from "react";
import { generateQrCells } from "@/lib/storage";

interface QrMatrixProps {
  code: string;
  size?: number;
}

export function QrMatrix({ code, size = 104 }: QrMatrixProps) {
  const cells = useMemo(() => generateQrCells(code), [code]);
  const grid = 11;
  const cellSize = 100 / grid;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`Digital check-in QR code for pass ${code}`}
      className="rounded-lg bg-white p-1.5 border border-[#0D1B1E]/15"
    >
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const r = Math.floor(idx / grid);
        const c = idx % grid;
        return (
          <rect
            key={idx}
            x={c * cellSize + 0.3}
            y={r * cellSize + 0.3}
            width={cellSize - 0.6}
            height={cellSize - 0.6}
            rx={1.2}
            fill="#0D1B1E"
          />
        );
      })}
    </svg>
  );
}
