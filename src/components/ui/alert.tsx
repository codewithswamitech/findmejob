import type { HTMLAttributes, PropsWithChildren } from "react";

export function Alert({
  className = "",
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
  return (
    <div
      {...props}
      className={`rounded-md border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-900 dark:border-yellow-900/30 dark:bg-yellow-900/20 dark:text-yellow-200 ${className}`}
    />
  );
}
