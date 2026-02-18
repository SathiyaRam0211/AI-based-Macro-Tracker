import { Outlet } from "react-router-dom";
import { Header } from "@/components/ui/Header";

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pb-24 md:pb-8">
        <Outlet />
      </main>
    </div>
  );
}
