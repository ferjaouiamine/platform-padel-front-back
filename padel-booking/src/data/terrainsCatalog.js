import { img } from "./assets";

/** Terrains "Nos Terrains d'Exception" - accueil et reservation joueur */
export const HOME_TERRAINS = [
  {
    id: "pavillon",
    featured: true,
    title: "Le Pavillon de Verre",
    badges: [
      { label: "Circuit Pro", className: "bg-k-secondary" },
      { label: "Exterieur", className: "bg-white bg-opacity-25" },
    ],
    description:
      "Une experience de jeu panoramique unique sous une architecture de verre ultra-moderne. Surface bleue homologuee, eclairage LED et cadre premium pour vos matchs et tournois.",
    image: img.terrainException1,
    price: "45 DT/h",
    status: "available",
    statusLabel: "Disponible",
  },
  {
    id: "sunset",
    featured: false,
    title: "Sunset Terrace",
    badges: [{ label: "Premium", className: "bg-white bg-opacity-25" }],
    description:
      "Terrain exterieur expose plein ouest pour des sessions en fin de journee. Filet reglementaire, vitrage anti-eblouissement et ambiance club conviviale.",
    caption: "Couchers de soleil sur le court, ideal pour jouer en fin de journee.",
    image: img.terrainException2,
    price: "42 DT/h",
    status: "available",
    statusLabel: "Disponible",
  },
  {
    id: "academy",
    featured: false,
    title: "Zone Academy",
    badges: [{ label: "Premium", className: "bg-white bg-opacity-25" }],
    description:
      "Espace indoor dedie a l'entrainement et aux cours : acoustique maitrisee, sol amortissant et cabines panoramiques pour suivre vos progres en toute tranquillite.",
    caption: "Indoor calme et lumineux, parfait pour cours et seances techniques.",
    image: img.terrainException3,
    price: "40 DT/h",
    status: "busy",
    statusLabel: "Complet",
  },
];
