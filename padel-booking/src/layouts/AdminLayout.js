import AppFrame from "../components/AppFrame";
import AppSidebar from "../components/AppSidebar";
import { ADMIN_NAV } from "../data/navConfig";

export default function AdminLayout({ title, children, navItems = ADMIN_NAV }) {
  return (
    <AppFrame title={title}>
      <div className="d-flex flex-grow-1 overflow-hidden min-h-0">
        <AppSidebar navItems={navItems} brandSubtitle="Pilotage admin" />
        <div className="flex-grow-1 overflow-auto min-w-0 d-flex flex-column">
          <main className="p-3 p-md-4 p-xl-5 flex-grow-1 bg-k-surface">{children}</main>
        </div>
      </div>
    </AppFrame>
  );
}
