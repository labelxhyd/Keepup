export interface SupplyProduct {
  id: string;
  code: string;
  name: string;
  price: string;
  priceNum: number;
  tag: string;
  description: string;
  sizes: string[];
  imageUrl?: string;
  hoverImageUrl?: string;
  gated?: boolean;
  finisherCode?: string;
}

export const SUPPLY_TAGLINE = "Buy more stuff. Get wilder projects.";

export const SUPPLY_PRODUCTS: SupplyProduct[] = [
  {
    id: "sup-01",
    code: "KP-01",
    name: "REBELLION HEAVY TEE",
    price: "£45",
    priceNum: 45,
    tag: "OPEN ISSUE",
    description: "280gsm combed cotton. Electric cobalt screenprint on washed carbon black.",
    sizes: ["S", "M", "L", "XL"],
    imageUrl: "/assets/products/rebellion-heavy-tee.jpg",
    hoverImageUrl: "/assets/products/rebellion-heavy-tee-alt.jpg",
  },
  {
    id: "sup-02",
    code: "KP-02",
    name: "KP3 TUBE MAP LONG SLEEVE",
    price: "£58",
    priceNum: 58,
    tag: "ARCHIVE DROP",
    description: "600km relay route schematic backprint. Built for night miles.",
    sizes: ["S", "M", "L", "XL"],
    imageUrl: "/assets/products/tube-map-long-sleeve.jpg",
    hoverImageUrl: "/assets/products/tube-map-long-sleeve-alt.jpg",
  },
  {
    id: "sup-03",
    code: "KP-03",
    name: "NO CHEAP DOPAMINE CAP",
    price: "£32",
    priceNum: 32,
    tag: "OPEN ISSUE",
    description: "Unstructured 6-panel technical twill. Embroidered mainframe mark.",
    sizes: ["OS"],
    imageUrl: "/assets/products/no-cheap-dopamine-cap.jpg",
    hoverImageUrl: "/assets/products/no-cheap-dopamine-cap-alt.jpg",
  },
  {
    id: "sup-04",
    code: "KP4-01",
    name: "TREADMILL FACTORY SHELL",
    price: "£140",
    priceNum: 140,
    tag: "KP4 FINISHER",
    description: "24-hour endurance windshell. Restricted to KP4 finishers.",
    sizes: ["S", "M", "L", "XL"],
    imageUrl: "/assets/products/treadmill-factory-shell.jpg",
    hoverImageUrl: "/assets/products/treadmill-factory-shell-alt.jpg",
    gated: true,
    finisherCode: "0000",
  },
  {
    id: "sup-05",
    code: "KP4-02",
    name: "EGO DEATH TECH SINGLET",
    price: "£62",
    priceNum: 62,
    tag: "KP4 FINISHER",
    description: "Ultralight perforated mesh singlet. Restricted to KP4 finishers.",
    sizes: ["S", "M", "L", "XL"],
    imageUrl: "/assets/products/ego-death-singlet.jpg",
    hoverImageUrl: "/assets/products/ego-death-singlet-alt.jpg",
    gated: true,
    finisherCode: "0000",
  },
  {
    id: "sup-06",
    code: "KP-06",
    name: "FIELD MANIFESTO ZINE (VOL. I)",
    price: "£18",
    priceNum: 18,
    tag: "PRINT",
    description: "64-page risograph booklet. Essays, field notes, and KP1–KP3 logs.",
    sizes: ["A5"],
    imageUrl: "/assets/products/field-manifesto-zine.jpg",
    hoverImageUrl: "/assets/products/field-manifesto-zine-alt.jpg",
  },
];
