import { NavLink } from "react-router-dom";
import AppIcon from "./AppIcon";

export default function AppSidebar({
  brandSubtitle = "Espace joueur",
  className = "d-none d-lg-flex flex-column bg-light border-end py-4 px-3 sidebar-fixed-w",
  navItems,
  style,
}) {
  return (
    <aside className={className} style={style}>
      <div className="d-flex align-items-center gap-2 px-2 mb-4">
        <div className="kinetic-gradient rounded-circle d-flex align-items-center justify-content-center text-white" style={{ width: 40, height: 40 }}>
          <AppIcon name="brand" size={20} />
        </div>
        <div>
          <div className="fw-bold text-k-primary small mb-0">Padel Booking</div>
          <div className="text-k-muted text-uppercase" style={{ fontSize: "0.55rem", letterSpacing: "0.06em" }}>
            {brandSubtitle}
          </div>
        </div>
      </div>
      <nav className="nav flex-column gap-2 flex-grow-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `nav-link rounded-pill d-flex align-items-center gap-2 py-2 px-3 small ${
                isActive ? "text-white kinetic-gradient shadow-ambient" : "text-secondary"
              }`
            }
          >
            <AppIcon name={item.icon} size={19} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
