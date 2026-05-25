import AppIcon from "./AppIcon";

export default function ConfirmActionModal({
  cancelLabel = "Annuler",
  confirmLabel = "Confirmer",
  description,
  confirmClassName = "btn btn-danger rounded-pill px-4",
  iconName = "logout",
  onCancel,
  onConfirm,
  title,
}) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: "rgba(12, 20, 38, 0.45)", zIndex: 1080 }}
    >
      <div className="card border-0 shadow-ambient rounded-4 w-100" style={{ maxWidth: 440 }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center gap-3 mb-3">
            <div className="rounded-circle bg-k-surface-low d-flex align-items-center justify-content-center" style={{ width: 52, height: 52 }}>
              <AppIcon name={iconName} size={22} className="text-k-primary" />
            </div>
            <div>
              <h2 className="h5 fw-bold mb-1">{title}</h2>
              <p className="small text-k-muted mb-0">{description}</p>
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-light rounded-pill px-4" onClick={onCancel}>
              {cancelLabel}
            </button>
            <button type="button" className={confirmClassName} onClick={onConfirm}>
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
