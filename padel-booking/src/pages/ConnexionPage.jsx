import AppFrame from "../components/AppFrame";
import AuthLoginPanel from "../components/AuthLoginPanel";
import { img } from "../data/assets";

export default function ConnexionPage() {
  return (
    <AppFrame title="Connexion">
      <div className="overflow-auto flex-grow-1 d-flex align-items-center justify-content-center p-3 p-md-4">
        <div className="w-100 bg-k-surface-lowest shadow-ambient rounded-k-xl overflow-hidden" style={{ maxWidth: "82rem" }}>
          <div className="row g-0">
            <div className="col-lg-6 d-none d-lg-block position-relative" style={{ minHeight: 560 }}>
              <div className="position-absolute top-0 start-0 w-100 h-100 kinetic-gradient opacity-75" style={{ mixBlendMode: "multiply", zIndex: 1 }} />
              <img src={img.loginSide} alt="" className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover" />
              <div className="position-absolute bottom-0 start-0 w-100 p-5 text-white" style={{ zIndex: 2 }}>
                <span className="text-uppercase small fw-bold d-block mb-2" style={{ color: "var(--k-secondary-fixed-dim)" }}>
                  Experience padel premium
                </span>
                <h1 className="display-4 fw-bold font-headline tracking-tight-k mb-3">
                  Un seul acces,
                  <br />
                  plusieurs espaces.
                </h1>
                <p className="col-10 text-white-50 mt-3 mb-4">
                  Choisissez votre role, saisissez vos identifiants et accedez directement a votre espace autorise.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  {[
                    { value: "joueur", label: "Joueur" },
                    { value: "coach", label: "Coach" },
                    { value: "admin", label: "Admin" },
                  ].map((role) => (
                    <span key={role.value} className="badge rounded-pill bg-white bg-opacity-25 px-3 py-2">
                      {role.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-lg-6 d-flex align-items-center justify-content-center p-4 p-md-5">
              <div className="w-100" style={{ maxWidth: 430 }}>
                <AuthLoginPanel />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppFrame>
  );
}
