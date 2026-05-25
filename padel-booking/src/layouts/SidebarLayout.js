import AppFrame from "../components/AppFrame";
import AppSidebar from "../components/AppSidebar";

/** Generic left sidebar + scrollable main (player / coach areas) */
export default function SidebarLayout({ title, navItems, brandSubtitle = "Espace joueur", children }) {
  return (
    <AppFrame title={title}>
      <div className="d-flex flex-grow-1 overflow-hidden min-h-0">
        <AppSidebar navItems={navItems} brandSubtitle={brandSubtitle} />
        <div className="flex-grow-1 overflow-auto min-w-0 d-flex flex-column">{children}</div>
      </div>
    </AppFrame>
  );
}
