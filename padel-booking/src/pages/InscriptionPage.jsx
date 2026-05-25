import AppFrame from "../components/AppFrame";
import AuthRegisterPanel from "../components/AuthRegisterPanel";
import { img } from "../data/assets";

export default function InscriptionPage() {
  return (
    <AppFrame title="Inscription">
      <div className="overflow-auto flex-grow-1">
        <div className="row g-0 min-vh-100">
          <div
            className="col-lg-6 d-none d-lg-flex flex-column justify-content-between p-5 position-relative text-white"
            style={{ background: "var(--k-primary)", minHeight: 560 }}
          >
            <div className="position-absolute top-0 start-0 w-100 h-100">
              <img
                src={img.registerSide}
                alt=""
                className="w-100 h-100 object-fit-cover opacity-50"
                style={{ mixBlendMode: "overlay" }}
              />
              <div className="position-absolute top-0 start-0 w-100 h-100 kinetic-gradient opacity-50" />
            </div>
            <div className="position-relative z-1 d-flex align-items-center gap-2">
              <div
                className="bg-white rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: 40, height: 40 }}
              >
                <span className="material-symbols-outlined text-k-primary">sports_tennis</span>
              </div>
              <span className="h4 fw-bold mb-0 font-headline">Padel Booking</span>
            </div>
            <div className="position-relative z-1 col-lg-10">
              <h1 className="display-5 fw-bold lh-sm mb-4">
                Creez votre
                <br />
                compte joueur.
              </h1>
              <p className="lead opacity-90">
                Les coachs sont geres par l'administration. Cette page est reservee a l'inscription des joueurs.
              </p>
            </div>
            <div className="position-relative z-1 small text-white-50">
              Si aucune photo n'est ajoutee, un avatar par defaut sera automatiquement utilise.
            </div>
          </div>

            <div className="col-lg-6 d-flex align-items-center justify-content-center p-4 p-md-5 bg-k-surface">
              <div className="w-100" style={{ maxWidth: 640 }}>
                <div className="d-flex d-lg-none align-items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-k-primary fs-2">sports_tennis</span>
                <span className="h5 fw-bold text-k-primary mb-0">Padel Booking</span>
              </div>
              <h2 className="h1 fw-bold mb-2">Creer un compte joueur</h2>
              <p className="text-k-muted fw-medium mb-4">Renseignez vos informations pour acceder a votre espace joueur.</p>
              <AuthRegisterPanel />
            </div>
          </div>
        </div>
      </div>
    </AppFrame>
  );
}
