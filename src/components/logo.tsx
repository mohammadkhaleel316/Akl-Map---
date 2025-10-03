import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export default function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("lucide lucide-brain-circuit", props.className)}
      {...props}
    >
      <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 0 0 8 22a3 3 0 0 0 5.953-1.075 4 4 0 0 0 .236-6.442A4 4 0 0 0 12 5Z" />
      <path d="M16 5.3a3 3 0 0 0 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 0 1 20 22a3 3 0 0 1-5.953-1.075 4 4 0 0 1-.236-6.442A4 4 0 0 1 16 5.3Z" />
      <path d="M9 18a2.5 2.5 0 0 0 2 0" />
      <path d="M15 18a2.5 2.5 0 0 1-2 0" />
      <path d="M12 14a2.5 2.5 0 0 0 2 0" />
      <path d="M12 14a2.5 2.5 0 0 1-2 0" />
      <path d="M12 22v-2" />
      <path d="M12 5V3" />
      <path d="M4.5 10.5v-2" />
      <path d="M19.5 10.5v-2" />
    </svg>
  );
}
