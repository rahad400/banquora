import { IMAGES } from "@/lib/images"

export type PackageCategory =
  | "Wedding"
  | "Corporate"
  | "Family"
  | "Birthday"
  | "Garden"

export interface CateringPackage {
  id: string
  name: string
  category: PackageCategory
  pricePerPerson: number
  minGuests: number
  maxGuests: number
  image: string
  shortDescription: string
  menuHighlights: string[]
  includes: string[]
}

export const PACKAGE_CATEGORIES: PackageCategory[] = [
  "Wedding",
  "Corporate",
  "Family",
  "Birthday",
  "Garden",
]

// Sample catalog data until packages are served from the database.
// Prices use the fixed BANQUORA tiers only: $12 / $20 / $32 / $45 per person.
export const PACKAGES: CateringPackage[] = [
  {
    id: "royal-wedding-banquet",
    name: "Royal Wedding Banquet",
    category: "Wedding",
    pricePerPerson: 45,
    minGuests: 100,
    maxGuests: 1000,
    image: IMAGES.weddingBiryani,
    shortDescription:
      "A grand wedding feast with royal biryani, slow-cooked mains, live stations, and a full dessert spread.",
    menuHighlights: [
      "Royal saffron biryani with tender lamb",
      "Live kebab and carving stations",
      "Seasonal salads and artisan breads",
      "Signature dessert and fruit display",
    ],
    includes: [
      "Professional serving staff",
      "Buffet setup and tableware",
      "Dedicated event coordinator",
      "Setup completed 60 minutes before guests arrive",
    ],
  },
  {
    id: "wedding-reception-feast",
    name: "Wedding Reception Feast",
    category: "Wedding",
    pricePerPerson: 32,
    minGuests: 80,
    maxGuests: 600,
    image: IMAGES.weddingHall,
    shortDescription:
      "An elegant reception menu with plated starters, generous mains, and warm hospitality for your guests.",
    menuHighlights: [
      "Plated starter with seasonal greens",
      "Herb-roasted chicken and beef mains",
      "Fragrant rice and roasted vegetables",
      "Wedding cake service support",
    ],
    includes: [
      "Professional serving staff",
      "Reception buffet setup",
      "Tableware and glassware",
      "Dedicated event coordinator",
    ],
  },
  {
    id: "corporate-gala-dinner",
    name: "Corporate Gala Dinner",
    category: "Corporate",
    pricePerPerson: 32,
    minGuests: 50,
    maxGuests: 500,
    image: IMAGES.corporateGala,
    shortDescription:
      "A polished gala dinner for award nights, launches, and executive celebrations with seamless service.",
    menuHighlights: [
      "Canapes and welcome drinks station",
      "Seared salmon and carved beef mains",
      "Truffle sides and seasonal vegetables",
      "Petit fours and coffee service",
    ],
    includes: [
      "Uniformed service team",
      "Gala table setup and tableware",
      "Run-of-show coordination",
      "Dietary options on request",
    ],
  },
  {
    id: "boardroom-lunch",
    name: "Boardroom Lunch",
    category: "Corporate",
    pricePerPerson: 20,
    minGuests: 20,
    maxGuests: 120,
    image: IMAGES.corporateLunch,
    shortDescription:
      "A refined working lunch that arrives on time, sets up quietly, and keeps meetings on schedule.",
    menuHighlights: [
      "Grilled chicken and grain bowls",
      "Fresh salads and artisan sandwiches",
      "Seasonal fruit and yogurt pots",
      "Coffee, tea, and infused water",
    ],
    includes: [
      "Quiet on-time setup",
      "Eco-friendly serving ware",
      "Vegetarian and halal options",
      "Cleanup after service",
    ],
  },
  {
    id: "family-soiree-feast",
    name: "Family Soiree Feast",
    category: "Family",
    pricePerPerson: 20,
    minGuests: 30,
    maxGuests: 200,
    image: IMAGES.familyCurry,
    shortDescription:
      "Comforting family-style curries and shared platters made for reunions and home celebrations.",
    menuHighlights: [
      "Slow-cooked signature curries",
      "Fragrant pilaf and fresh naan",
      "Garden salads and raita",
      "Warm traditional desserts",
    ],
    includes: [
      "Family-style serving platters",
      "Serving staff for the event",
      "Tableware and buffet setup",
      "Spice level adjusted to your taste",
    ],
  },
  {
    id: "family-celebration-dinner",
    name: "Family Celebration Dinner",
    category: "Family",
    pricePerPerson: 12,
    minGuests: 20,
    maxGuests: 150,
    image: IMAGES.familyFeast,
    shortDescription:
      "A warm, generous dinner for birthdays, anniversaries, and family gatherings at an honest price.",
    menuHighlights: [
      "Home-style chicken and vegetable mains",
      "Steamed rice and fresh breads",
      "Crisp salads and pickles",
      "Classic custard and fruit dessert",
    ],
    includes: [
      "Buffet setup and tableware",
      "Serving support during dinner",
      "Kids-friendly options on request",
      "Cleanup after service",
    ],
  },
  {
    id: "birthday-dessert-party",
    name: "Birthday Dessert Party",
    category: "Birthday",
    pricePerPerson: 12,
    minGuests: 25,
    maxGuests: 200,
    image: IMAGES.birthdayTable,
    shortDescription:
      "A joyful birthday spread with party bites, a styled dessert table, and drinks for every guest.",
    menuHighlights: [
      "Mini sliders and party bites",
      "Styled dessert and cupcake table",
      "Fresh juices and mocktails",
      "Birthday cake cutting support",
    ],
    includes: [
      "Dessert table styling",
      "Party serving ware",
      "Serving staff for the event",
      "Setup and cleanup included",
    ],
  },
  {
    id: "garden-celebration",
    name: "Garden Celebration",
    category: "Garden",
    pricePerPerson: 32,
    minGuests: 40,
    maxGuests: 300,
    image: IMAGES.gardenLights,
    shortDescription:
      "An open-air celebration under string lights with live stations and a relaxed luxury feel.",
    menuHighlights: [
      "Live grill and pasta stations",
      "Wood-fired breads and dips",
      "Garden salads and grilled vegetables",
      "Dessert jars and coffee cart",
    ],
    includes: [
      "Outdoor buffet setup",
      "Professional serving staff",
      "Tableware and glassware",
      "Weather backup plan support",
    ],
  },
  {
    id: "garden-grill-gathering",
    name: "Garden Grill Gathering",
    category: "Garden",
    pricePerPerson: 20,
    minGuests: 30,
    maxGuests: 250,
    image: IMAGES.gardenParty,
    shortDescription:
      "A laid-back garden gathering with smoky grills, fresh sides, and plenty for everyone to share.",
    menuHighlights: [
      "Charcoal-grilled kebabs and chicken",
      "Corn, salads, and grilled vegetables",
      "Fresh breads and house sauces",
      "Seasonal fruit and iced drinks",
    ],
    includes: [
      "Grill station with chef",
      "Outdoor serving setup",
      "Eco-friendly serving ware",
      "Cleanup after service",
    ],
  },
]

export function getPackageById(id: string): CateringPackage | undefined {
  return PACKAGES.find((item) => item.id === id)
}
