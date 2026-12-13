import type { ReactNode } from "react";
import { ProShell } from "@/components/pro/ProShell";

export const metadata = { title: { default: "AgriTerre Exploitation", template: "%s · AgriTerre Exploitation" } };

export default function ProLayout({ children }: { children: ReactNode }) {
  return <ProShell>{children}</ProShell>;
}
