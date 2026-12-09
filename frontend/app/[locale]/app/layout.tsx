/**
 * The pages under /app: the samples, the gallery, the replays and the lab. They fill at least the
 * screen, so the footer starts below it.
 */
export default function AppLayout({ children }: LayoutProps<"/[locale]/app">) {
  return <div className="flex min-h-svh flex-col">{children}</div>;
}
