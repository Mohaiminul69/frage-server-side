import type { MadeFor, PerfumeType } from "../modules/perfume/perfume.validation.js";

export type SeedPerfume = {
  name: string;
  type: PerfumeType;
  made_for: MadeFor;
  price: number;
  description: string;
  image_url: string;
};

// Starter catalogue for the shop. Images are the original Frage product photos on ImgBB.
// Gucci Mémoire d'une Odeur is left out until it has a working image again.
export const perfumes: SeedPerfume[] = [
  {
    name: "BOSS The Scent Private Accord",
    type: "perfume",
    made_for: "men",
    price: 65,
    description:
      "A warm, addictive take on BOSS The Scent. Smooth notes of cocoa and coffee wrap around a soft, spicy heart, giving a confident scent that stays close to the skin. Made for evenings out.",
    image_url: "https://i.ibb.co/HGFpKKF/boss-1.png",
  },
  {
    name: "HUGO Deep Red",
    type: "perfume",
    made_for: "women",
    price: 42,
    description:
      "A bold fruity-floral fragrance for nights that run late. Bright and juicy at first, it settles into a warm, sensual base that lingers long after you leave the room.",
    image_url: "https://i.ibb.co/nCPN09J/hugo-1.png",
  },
  {
    name: "Dior Eau Sauvage Parfum",
    type: "perfume",
    made_for: "men",
    price: 142,
    description:
      "A refined, aromatic classic. Fresh citrus opens onto a smooth, woody trail that feels polished and effortless, easy to wear from the office to a late dinner.",
    image_url: "https://i.ibb.co/NSKdcHm/Y0896220-F089624009-E01-ZHC.jpg",
  },
  {
    name: "Dior Homme Intense",
    type: "perfume",
    made_for: "men",
    price: 112,
    description:
      "Elegant and quietly powdery. Soft iris meets warm woods in a sophisticated scent that feels like a perfectly tailored suit.",
    image_url: "https://i.ibb.co/gZMP0Fb/dior-men.png",
  },
  {
    name: "Gucci Bloom Ambrosia di Fiori",
    type: "perfume",
    made_for: "women",
    price: 145,
    description:
      "A rich, enveloping floral bouquet. Lush white flowers and a deeper, warmer heart make this an intense new chapter of the Gucci Bloom story.",
    image_url: "https://i.ibb.co/vhy003S/gucci-perfume2.png",
  },
  {
    name: "Dior Higher Energy",
    type: "perfume",
    made_for: "men",
    price: 69,
    description:
      "Fresh, sporty and full of energy. Bright citrus and cool aromatic notes make it an easy everyday scent for active days.",
    image_url: "https://i.ibb.co/F6k5KKm/Y0996346-E03-GHC.jpg",
  },
  {
    name: "Dior Poison Girl",
    type: "perfume",
    made_for: "women",
    price: 76,
    description:
      "Playful and seductive. A sweet, gourmand trail with hints of rose and vanilla, for someone who loves to stand out.",
    image_url: "https://i.ibb.co/3N1w4dW/Y0763220-F076322009-E01-ZHC.jpg",
  },
  {
    name: "Forever and Ever Dior",
    type: "perfume",
    made_for: "women",
    price: 146,
    description:
      "A soft, romantic floral. Delicate petals and a clean, airy finish create a tender scent that feels timeless.",
    image_url: "https://i.ibb.co/3SFLFhC/Y0030726-F003074609-E01-ZHC.jpg",
  },
  {
    name: "Dolce&Gabbana The One",
    type: "perfume",
    made_for: "women",
    price: 126,
    description:
      "Warm, luminous and feminine. Juicy fruit and soft florals rest on a creamy, amber base, like a scent made of golden hour.",
    image_url: "https://i.ibb.co/rvtHKyd/dolce-gabbana-the-one.png",
  },
  {
    name: "Dior Jules",
    type: "perfume",
    made_for: "men",
    price: 116,
    description:
      "A bold, green and woody fragrance with a peppery spark. Confident and a little unconventional, for those who like their scent with character.",
    image_url: "https://i.ibb.co/bzT3X6x/Y0061201-F006124109-E01-ZHC.jpg",
  },
  {
    name: "Dolce&Gabbana Velvet Desert Oud",
    type: "perfume",
    made_for: "unisex",
    price: 166,
    description:
      "Deep, smoky and opulent. Rich oud and warm resins evoke desert nights in an intense, long-lasting scent for anyone who loves something exotic.",
    image_url: "https://i.ibb.co/dW08WrS/DG-Desert-Oud.png",
  },
];
