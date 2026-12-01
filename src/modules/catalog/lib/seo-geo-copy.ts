/**
 * Category-level DTC SEO, Buyer Objection Proofing, and Strategic Decision FAQs.
 * Grounded in modular apartment furniture & sleep construction specs, 100% branded for E-pig.
 */

export type BuyerObjectionProof = {
  hesitation: string;
  proof: string;
};

export type StrategicFaq = {
  question: string;
  answer: string;
};

export type CategorySeoGeoProfile = {
  handle: string;
  metaDescription: string;
  buyingGuideTitle: string;
  buyingGuideLead: string;
  assemblySpec: string;
  doorwayClearanceSpec: string;
  careSpec: string;
  objections: readonly BuyerObjectionProof[];
  faqs: readonly StrategicFaq[];
};

const CATEGORY_TO_HANDLE: Record<string, string> = {
  Sofas: "sofas",
  Mattresses: "mattresses",
  "Sofa Beds": "sofa-beds",
  Armchairs: "armchairs",
  Tables: "tables",
  Outdoor: "outdoor",
  "Living Room": "living-room",
  Bedroom: "bedroom",
};

export function categoryToCollectionHandle(category: string): string {
  return CATEGORY_TO_HANDLE[category] ?? category.toLowerCase().replace(/\s+/g, "-");
}

const PROFILES: Record<string, CategorySeoGeoProfile> = {
  sofas: {
    handle: "sofas",
    metaDescription:
      "Shop E-pig modular and 3-seater sofas engineered for apartment elevators, tool-free 20-minute assembly, and everyday lounge durability.",
    buyingGuideTitle: "How to Choose an E-pig Apartment-Ready Sofa",
    buyingGuideLead:
      "Every E-pig modular sofa ships in compact, elevator-friendly cartons designed to clear standard 72 cm apartment doorways and narrow stairwells. Frames combine FSC-certified timber and reinforced steel brackets that slide-lock without power tools in under 20 minutes, paired with high-resilience multi-layer foam cushions.",
    assemblySpec: "Tool-free slide-lock brackets (approx. 15–25 minutes)",
    doorwayClearanceSpec: "Modular cartons clear standard >= 72 cm apartment doorways",
    careSpec: "Spot-clean weave; removable cushion covers on selected ranges",
    objections: [
      {
        hesitation: "Will a 3-seater or modular chaise fit up a narrow apartment lift or stairwell?",
        proof: "Sections pack individually rather than as a single rigid 240 cm frame, clearing standard 72 cm doorways and tight hallway turns.",
      },
      {
        hesitation: "Do modular sections slide apart on timber or tile floors?",
        proof: "Heavy-duty interlocking under-frame connectors and high-grip feet keep modules aligned without floor damage.",
      },
      {
        hesitation: "How complicated is setup without a handyman?",
        proof: "Slide-in brackets and hand-tightened legs assemble in 15–25 minutes with zero drills or hex-key guesswork.",
      },
    ],
    faqs: [
      {
        question: "What minimum doorway width is needed for E-pig modular sofas?",
        answer:
          "E-pig modular sofas ship in separated seat, backrest, and arm cartons engineered for standard 72 cm apartment doorways and passenger lifts. Check the selected variant width, depth, and height table on this page to plan 75 cm of living-room walkway clearance.",
      },
      {
        question: "Do E-pig sofas require tools for assembly?",
        answer:
          "No power tools are required. Sections connect via pre-fitted slide-lock brackets and twist-in feet, allowing two people to unbox and assemble a 3-seater configuration in roughly 20 minutes.",
      },
      {
        question: "How do I compare two E-pig sofa sizes or fabrics side by side?",
        answer:
          "Select any variant on a product page and click Add to comparison to inspect dimensions, materials, availability, and market pricing side by side in the Compare tool.",
      },
      {
        question: "Are E-pig upholstery fabrics suitable for everyday family and pet use?",
        answer:
          "Tightly woven polyester-linen and textured bouclé blends resist snagging and everyday spills. Blot liquid marks promptly with a damp cloth and mild pH-neutral soap.",
      },
      {
        question: "Does placing an order on this E-pig storefront charge real money?",
        answer:
          "No. E-pig runs as an engineering sandbox storefront: Australian checkout uses Stripe test cards only, and no real payment, stock reservation, or physical delivery occurs.",
      },
    ],
  },
  mattresses: {
    handle: "mattresses",
    metaDescription:
      "Explore E-pig breathable CloudCell foam mattresses with zoned spinal support, partner zero-disturbance isolation, and washable covers.",
    buyingGuideTitle: "Choosing the Right E-pig Mattress Support & Cooling Profile",
    buyingGuideLead:
      "E-pig mattresses pair open-cell breathable CloudCell comfort foam with 3-zone to 7-zone high-density support cores ranging from 25 cm to 31 cm in height. Unlike traditional spring units that transfer motion across the bed, zoned foam absorbs partner movement while zip-off TENCEL Lyocell covers simplify seasonal care.",
    assemblySpec: "Compressed roll-pack unboxing; expands within minutes, settles in 24–72 hours",
    doorwayClearanceSpec: "Single-person roll-box fits lifts, spiral stairs, and 65 cm+ doorways",
    careSpec: "Zip-off top cover; rotate head-to-toe every 3–6 months",
    objections: [
      {
        hesitation: "Do all-foam mattresses trap body heat in humid summers?",
        proof: "Open-cell CloudCell foam channels airflow rather than trapping heat like dense viscoelastic memory foam, paired with breathable TENCEL covers.",
      },
      {
        hesitation: "What if medium-firm feels too soft or too firm for my back?",
        proof: "Selected E-pig mattresses feature flippable comfort layers so sleepers can switch between medium-firm and firm support at home.",
      },
      {
        hesitation: "Will I feel my partner tossing and turning at night?",
        proof: "Zero-disturbance foam isolation damps motion locally without interconnected metal coils.",
      },
    ],
    faqs: [
      {
        question: "How tall are E-pig mattresses and do standard fitted sheets fit?",
        answer:
          "Core E-pig mattresses measure between 25 cm and 31 cm high depending on the model tier, fitting standard Australian, Singaporean, and US deep-wall fitted sheets without corner slip.",
      },
      {
        question: "What is the difference between 3-zone and 7-zone mattress support?",
        answer:
          "3-zone cores reinforce shoulder, hip, and foot alignment for balanced everyday sleep, whereas 7-zone Luxe builds add finer lumbar, thigh, and calf contouring for side and combination sleepers.",
      },
      {
        question: "How long after unboxing can I sleep on an E-pig mattress?",
        answer:
          "You can sleep on the mattress within a few hours of unrolling; full foam loft and firmness calibration finish settling within 24 to 72 hours in a ventilated room.",
      },
      {
        question: "Do E-pig mattresses work on slatted bed bases?",
        answer:
          "Yes. Place the mattress on a flat platform base or rigid slats spaced no more than 7.5 cm apart to maintain even support.",
      },
      {
        question: "Is checkout live on the E-pig mattress catalog?",
        answer:
          "Australian sandbox checkout supports full end-to-end Stripe test-card verification without charging real funds or dispatching physical mattresses.",
      },
    ],
  },
  "sofa-beds": {
    handle: "sofa-beds",
    metaDescription:
      "Shop E-pig fold-out sofa beds that convert from compact living-room seating to flat guest sleepers in seconds without squeaky metal bars.",
    buyingGuideTitle: "E-pig Sofa Beds: Compact Daytime Footprint, Flat Nighttime Sleep",
    buyingGuideLead:
      "Traditional pull-out sofa beds rely on heavy metal trampolines with a thin bar under your spine. E-pig sofa beds use a 4-second fold-out cushioned platform that transitions smoothly from upright apartment sofa to a supportive sleeper—ideal for home offices and studio apartments.",
    assemblySpec: "Tool-free slot-together frame (approx. 15–20 minutes)",
    doorwayClearanceSpec: "Boxed components clear standard 70 cm+ interior study doors",
    careSpec: "Vacuum crevices monthly; spot-clean or unzip washable covers where fitted",
    objections: [
      {
        hesitation: "Will guests feel a hard metal bar across their lower back?",
        proof: "Zero metal fold-out mechanisms—guests sleep on continuous layered CloudCell and high-density support foam.",
      },
      {
        hesitation: "How much forward room clearance do I need when unfolded?",
        proof: "Unfolds forward into a compact double/queen length (~210–220 cm depth open) while keeping daytime depth around 95–102 cm.",
      },
    ],
    faqs: [
      {
        question: "How fast does an E-pig sofa bed convert from sofa to bed?",
        answer:
          "In roughly 4 to 10 seconds: remove back cushions and unfold the hinged seat platform forward onto the floor—no heavy lifting or metal springs required.",
      },
      {
        question: "Can an E-pig sofa bed fit through a narrow study or spare-room door?",
        answer:
          "Yes. Because the backrest, arms, and base arrive in separate flat-packed cartons rather than pre-assembled, components easily pass 70 cm interior doorways.",
      },
      {
        question: "What sheet size fits an E-pig fold-out sofa bed?",
        answer:
          "Match the variant width (1.5-seater single, 2.5-seater double, or 3-seater queen) to standard fitted or flat sheets with a mattress protector.",
      },
      {
        question: "Are matching storage or lounge ottomans available?",
        answer:
          "Yes. Browse the Sofa Beds and Living Room collections or use Compare to pair matching upholstery colours across sofa beds and ottomans.",
      },
      {
        question: "How does E-pig sandbox pricing work across AU, SG, and US?",
        answer:
          "Each market displays localized currency (AUD, SGD, USD) from deterministic catalog fixtures; sandbox Stripe test checkout is enabled on the Australian market.",
      },
    ],
  },
};

function buildDefaultProfile(handle: string, title: string): CategorySeoGeoProfile {
  return {
    handle,
    metaDescription: `Browse E-pig ${title.toLowerCase()} crafted with FSC-certified timber, durable fabrics, and tool-free apartment-friendly assembly.`,
    buyingGuideTitle: `E-pig ${title} Buying & Space Planning Guide`,
    buyingGuideLead: `E-pig ${title.toLowerCase()} pieces combine warm timber finishes, durable textiles, and compact modular packaging built for modern apartments. Measure your primary wall width plus 75 cm of circulation space, and compare exact variant dimensions before adding to your bag.`,
    assemblySpec: "Tool-free or minimal-hardware home assembly (10–25 minutes)",
    doorwayClearanceSpec: "Flat-packed cartons sized for standard 72 cm apartment doorways",
    careSpec: "Wipe timber with a dry microfibre cloth; blot fabric spills promptly",
    objections: [
      {
        hesitation: "Will the finish and proportions suit compact urban rooms?",
        proof: "Clean architectural lines, elevated legs for visual lightness, and exact cm dimensions listed per option.",
      },
      {
        hesitation: "Can I assemble and move pieces easily if I rent?",
        proof: "Designed for quick disassembly and re-assembly across moves without stripping wood screws.",
      },
    ],
    faqs: [
      {
        question: `How do I verify exact dimensions for E-pig ${title.toLowerCase()}?`,
        answer: `Check the Specification table on each product page or add up to four options to the E-pig Compare tool to view width, depth, height, materials, and ${title.toLowerCase()} pricing side by side.`,
      },
      {
        question: `What materials are used across the E-pig ${title.toLowerCase()} collection?`,
        answer: `Pieces use responsibly sourced timber veneers, solid ash or oak accents, powder-coated steel or aluminium hardware, and durable woven upholstery depending on indoor or outdoor use.`,
      },
      {
        question: "How does delivery and assembly work?",
        answer: "E-pig designs arrive in apartment-friendly cartons engineered for fast tool-free or single-key home setup. Note that this sandbox storefront simulates checkout without physical shipping.",
      },
      {
        question: "Can I filter by colour, price range, and in-stock availability?",
        answer: "Yes. Use the collection filter bar above the product grid to narrow by upholstery/finish colour, minimum and maximum price, and in-stock sandbox options.",
      },
      {
        question: "Are filtered URLs indexed separately in search engines?",
        answer: "No. Filtered and sorted collection views automatically canonicalize to the clean parent collection URL so search engines index only authoritative category pages.",
      },
    ],
  };
}

export function getCategorySeoGeoProfile(handleOrCategory: string, titleFallback?: string): CategorySeoGeoProfile {
  const handle = CATEGORY_TO_HANDLE[handleOrCategory] ?? handleOrCategory.toLowerCase().replace(/\s+/g, "-");
  if (PROFILES[handle]) return PROFILES[handle];
  const displayTitle =
    titleFallback ??
    handle
      .split("-")
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
      .join(" ");
  return buildDefaultProfile(handle, displayTitle || "Furniture");
}
