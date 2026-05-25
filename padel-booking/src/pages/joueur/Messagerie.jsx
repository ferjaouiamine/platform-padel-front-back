import AppFrame from "../../components/AppFrame";
import { useLocation } from "react-router-dom";
import AppSidebar from "../../components/AppSidebar";
import { MESSENGER_NAV } from "../../data/navConfig";
import MessengerContent from "../../components/MessengerContent";

export default function MessageriePage() {
  const location = useLocation();

  return (
    <AppFrame title="Messagerie">
      <div className="d-flex flex-grow-1 overflow-hidden min-h-0">
        <AppSidebar navItems={MESSENGER_NAV} />
        <MessengerContent initialParticipant={location.state?.recipient || null} />
      </div>
    </AppFrame>
  );
}
