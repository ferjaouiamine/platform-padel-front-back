export function slugifyValue(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildSuggestedSlug(prenom = "", nom = "") {
  return slugifyValue([prenom, nom].filter(Boolean).join(" "));
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve(String(reader.result || ""));
    };

    reader.onerror = () => {
      reject(new Error("Impossible de lire l'image selectionnee."));
    };

    reader.readAsDataURL(file);
  });
}
