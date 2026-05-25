import { useLocation } from "react-router-dom";
import SidebarLayout from "../../layouts/SidebarLayout";
import { COACH_APP_NAV } from "../../data/navConfig";
import MessengerContent from "../../components/MessengerContent";

export default function CoachMessageriePage() {
  const location = useLocation();

  return (
    <SidebarLayout title="Messagerie coach" navItems={COACH_APP_NAV} brandSubtitle="Espace coach">
      <MessengerContent initialParticipant={location.state?.recipient || null} />
    </SidebarLayout>
  );
}
