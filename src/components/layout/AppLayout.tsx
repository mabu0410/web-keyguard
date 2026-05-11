import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export const AppLayout = (): JSX.Element => {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-shell">
        <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
        <main className="page-shell">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

