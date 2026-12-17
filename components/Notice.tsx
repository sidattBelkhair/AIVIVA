import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

/** Warning box: icon + text, so it never relies on color alone. */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span dir="auto">{children}</span>
    </p>
  );
}
