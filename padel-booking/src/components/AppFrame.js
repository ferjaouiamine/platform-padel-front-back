import { useEffect, useState } from "react";
import { consumeAuthFlashMessage } from "../lib/session";
import AppIcon from "./AppIcon";
import StitchAppBar from "./StitchAppBar";

export default function AppFrame({ title, children }) {
  const [flashMessage, setFlashMessage] = useState("");

  useEffect(() => {
    const pendingMessage = consumeAuthFlashMessage();
    if (pendingMessage) {
      setFlashMessage(pendingMessage);
    }
  }, []);

  useEffect(() => {
    if (!flashMessage) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setFlashMessage("");
    }, 2600);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [flashMessage]);

  return (
    <div className="d-flex flex-column vh-100 overflow-hidden bg-k-surface">
      <StitchAppBar title={title} />
      {flashMessage ? (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(12, 20, 38, 0.28)", zIndex: 1090 }}
        >
          <div className="card border-0 shadow-ambient rounded-4 w-100" style={{ maxWidth: 420 }}>
            <div className="card-body p-4 text-center">
              <div
                className="mx-auto mb-3 rounded-circle bg-success bg-opacity-10 d-flex align-items-center justify-content-center"
                style={{ width: 58, height: 58 }}
              >
                <AppIcon name="check_circle" size={28} className="text-success" />
              </div>
              <h2 className="h5 fw-bold text-k-primary mb-2">Connexion reussie</h2>
              <p className="text-k-muted mb-0">{flashMessage}</p>
            </div>
          </div>
        </div>
      ) : null}
      <div className="flex-grow-1 d-flex flex-column overflow-hidden min-h-0">{children}</div>
    </div>
  );
}
