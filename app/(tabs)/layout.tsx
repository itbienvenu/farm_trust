import { BottomNav } from "@/components/BottomNav";

export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <main className="min-h-screen pb-24">{children}</main>
      <BottomNav />
    </>
  );
}
