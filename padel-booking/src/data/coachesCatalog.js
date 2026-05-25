import { img } from "./assets";

/** Coachs affichés Accueil + annuaire joueur (mêmes photos que l’accueil) */
export const PLAYER_COACHES = [
  {
    slug: "marco-silva",
    name: "Marco Silva",
    photo: img.coachPhoto1,
    price: 52,
    spec: "Puissance & finitions",
    rating: "4.9",
    exp: "10 ans d’exp.",
    tagline: "Spécialiste de l’attaque, de la volée et du smash.",
    bio: "Ancien compétiteur régional, Marco structure chaque séance avec des objectifs clairs : gagner le filet, enchaîner les smashs et garder le rythme en défense. Pédagogie exigeante mais bienveillante, adaptée du loisir à la compétition.",
  },
  {
    slug: "elena-rodriguez",
    name: "Elena Rodriguez",
    photo: img.coachPhoto2,
    price: 48,
    spec: "Défense & placement",
    rating: "5.0",
    exp: "8 ans d’exp.",
    tagline: "Jeu de patience, lecture du terrain et relances précises.",
    bio: "Elena aide les joueurs à mieux se placer, à gérer les appuis et à transformer la défense en opportunité d’attaque. Idéale pour structurer un jeu de couple stable et efficace.",
  },
  {
    slug: "alex-chen",
    name: "Alex Chen",
    photo: img.coachPhoto3,
    price: 50,
    spec: "Tactique & régularité",
    rating: "4.8",
    exp: "10 ans d’exp.",
    tagline: "Analyse du match, choix de frappes et gestion de l’effort.",
    bio: "Alex travaille la tactique par petits modules : zones à viser, types de balles selon l’adversaire, et routines pour garder la concentration sur la durée.",
  },
  {
    slug: "sarah-jenkins",
    name: "Sarah Jenkins",
    photo: img.coachPhoto4,
    price: 47,
    spec: "Physique & endurance",
    rating: "4.9",
    exp: "9 ans d’exp.",
    tagline: "Intensité contrôlée, déplacements et régularité au mur.",
    bio: "Sarah combine travail athlétique et technique pour que vous teniez les échanges serrés sans perdre en qualité de frappe. Parfaite pour monter en intensité en restant précis.",
  },
];

export function getCoachBySlug(slug) {
  if (!slug) return PLAYER_COACHES[0];
  const found = PLAYER_COACHES.find((c) => c.slug === slug);
  return found ?? PLAYER_COACHES[0];
}

