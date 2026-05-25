export function formatCurrency(value) {
  return `${new Intl.NumberFormat("fr-TN", {
    maximumFractionDigits: 0,
  }).format(Number(value || 0))} DT`;
}

export function formatPricePerHour(value) {
  return `${new Intl.NumberFormat("fr-TN", {
    maximumFractionDigits: 0,
  }).format(Number(value || 0))} DT/h`;
}

export function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function reservationStatusLabel(status) {
  return (
    {
      pending: "En attente",
      confirmed: "Confirmee",
      refused: "Refusee",
      cancelled: "Annulee",
    }[status] || status
  );
}

export function reservationStatusClass(status) {
  return (
    {
      pending: "bg-warning text-dark",
      confirmed: "bg-success bg-opacity-10 text-success",
      refused: "bg-danger bg-opacity-10 text-danger",
      cancelled: "bg-secondary",
    }[status] || "bg-light text-dark"
  );
}

export function terrainStatusLabel(status) {
  return (
    {
      available: "Disponible",
      maintenance: "Maintenance",
      busy: "Complet",
    }[status] || status
  );
}

export function terrainStatusClass(status) {
  return status === "available"
    ? "bg-success bg-opacity-10 text-success"
    : status === "maintenance"
      ? "bg-warning text-dark"
      : "bg-danger bg-opacity-10 text-danger";
}

export function buildFullName(user) {
  if (!user) {
    return "";
  }

  return user.fullName || [user.prenom, user.nom].filter(Boolean).join(" ").trim() || user.email || "Utilisateur";
}
