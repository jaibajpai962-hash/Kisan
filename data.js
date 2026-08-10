/**
 * data.js
 * -----------------------------------------------------------------------
 * Static scheme + farmer-profile data for the Government Schemes module.
 *
 * This file is intentionally kept separate from app.js so it can later be
 * swapped for a real API response, e.g.
 *
 *   GET /api/schemes            -> returns SCHEME_DATA
 *   GET /api/farmer/profile     -> returns DEFAULT_FARMER_PROFILE
 *   GET /api/lookups/states     -> returns INDIAN_STATES
 *
 * Field names are kept flat and JSON-serialisable on purpose so the exact
 * same shape can be produced by a Flask/Django view without any reshaping
 * on the frontend.
 * -----------------------------------------------------------------------
 */

const INDIAN_STATES = [
  "All India", "Andhra Pradesh", "Bihar", "Gujarat", "Haryana", "Karnataka",
  "Madhya Pradesh", "Maharashtra", "Punjab", "Rajasthan", "Tamil Nadu",
  "Uttar Pradesh", "West Bengal"
];

const FARMER_CATEGORIES = ["Marginal Farmer", "Small Farmer", "Other"];

const CROPS = ["Wheat", "Rice", "Potato", "Sugarcane", "Cotton", "Pulses"];

const LAND_SIZE_BUCKETS = [
  { id: "lt1", label: "< 1 acre", min: 0, max: 1 },
  { id: "1to2", label: "1–2 acres", min: 1, max: 2 },
  { id: "2to5", label: "2–5 acres", min: 2, max: 5 },
  { id: "gt5", label: "> 5 acres", min: 5, max: Infinity }
];

/**
 * The signed-in farmer's profile. In production this would come from
 * the user's saved account details; here it also doubles as the value
 * driving the filter controls, so changing a filter updates "your
 * profile" and re-ranks the Recommended section.
 */
const DEFAULT_FARMER_PROFILE = {
  state: "Uttar Pradesh",
  landSizeAcres: 2.5,
  category: "Small Farmer",
  crop: "Wheat"
};

/**
 * type: "central" | "state" | "crop"
 * eligibility.states: ["All India"] or a list of specific states
 * eligibility.categories: subset of FARMER_CATEGORIES, or ["All"]
 * eligibility.crops: subset of CROPS, or ["All"]
 * eligibility.landSize: { min, max } in acres, max: Infinity for "no cap"
 * eligibility.verifyNote: shown when a criterion can't be auto-confirmed
 */
const SCHEME_DATA = [
  {
    id: "pm-kisan",
    name: "PM-KISAN",
    type: "central",
    department: "Ministry of Agriculture & Farmers Welfare",
    shortDescription: "Direct income support for eligible farmer families, paid straight to their bank account.",
    objective: "To supplement the financial needs of land-holding farmer families in procuring inputs for healthy crop growth and ensuring proper crop yields.",
    benefitSummary: "₹6,000/year",
    benefitDetail: "₹6,000 per year, released in three equal instalments of ₹2,000 every four months, transferred directly to the farmer's bank account.",
    eligibility: {
      states: ["All India"],
      categories: ["Marginal Farmer", "Small Farmer", "Other"],
      crops: ["All"],
      landSize: { min: 0, max: Infinity },
      verifyNote: "Land records must be seeded with Aadhaar for automatic verification."
    },
    documents: ["Aadhaar card", "Land ownership papers / khatauni", "Bank passbook", "Passport-size photo"],
    applicationProcess: "Register on the PM-KISAN portal or through the local Common Service Centre (CSC). Fill in Aadhaar, land, and bank details, then submit for verification by the state nodal officer.",
    importantNotes: "Landholding families where any member is an income-tax payee or holds a constitutional post are not eligible.",
    officialUrl: "https://pmkisan.gov.in"
  },
  {
    id: "pmfby",
    name: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
    type: "central",
    department: "Ministry of Agriculture & Farmers Welfare",
    shortDescription: "Low-premium crop insurance that protects farmers against yield loss from natural calamities, pests, and disease.",
    objective: "To provide comprehensive insurance cover against crop failure, stabilising farmer income and encouraging the adoption of modern farming practices.",
    benefitSummary: "Up to full sum insured on crop loss",
    benefitDetail: "Farmers pay a maximum premium of 2% for Kharif crops, 1.5% for Rabi crops, and 5% for commercial/horticultural crops; the rest is subsidised. Claim payout is proportional to the assessed loss.",
    eligibility: {
      states: ["All India"],
      categories: ["Marginal Farmer", "Small Farmer", "Other"],
      crops: ["Wheat", "Rice", "Cotton", "Pulses"],
      landSize: { min: 0, max: Infinity },
      verifyNote: "Notified crop and season for your district must be confirmed with your local agriculture office."
    },
    documents: ["Aadhaar card", "Land records", "Bank passbook", "Sowing certificate (for loanee farmers, this is auto-filed by the bank)"],
    applicationProcess: "Apply through your bank if you have a crop loan (enrolment is automatic), or directly via the National Crop Insurance Portal / nearest CSC before the cut-off date for your crop season.",
    importantNotes: "Enrolment closes before each sowing season — check the cut-off date for your district and crop.",
    officialUrl: "https://pmfby.gov.in"
  },
  {
    id: "kcc",
    name: "Kisan Credit Card (KCC)",
    type: "central",
    department: "Department of Financial Services, Ministry of Finance",
    shortDescription: "Affordable, flexible credit for crop production, post-harvest expenses, and allied farm activities.",
    objective: "To give farmers timely access to short-term credit at low interest, reducing dependence on informal moneylenders.",
    benefitSummary: "Credit up to ₹3 lakh at 4% interest*",
    benefitDetail: "Interest subvention brings the effective rate to 4% per annum on loans up to ₹3 lakh for farmers who repay on time, with a flexible repayment schedule matched to the crop cycle.",
    eligibility: {
      states: ["All India"],
      categories: ["Marginal Farmer", "Small Farmer", "Other"],
      crops: ["All"],
      landSize: { min: 0, max: Infinity },
      verifyNote: "Final loan limit depends on your bank's assessment of land and cropping pattern."
    },
    documents: ["Aadhaar card", "Land ownership documents", "Bank account", "Passport-size photo"],
    applicationProcess: "Apply at any nearby bank branch (public, private, or cooperative) or online via the bank's KCC portal. Most banks issue the card within 2 weeks of document verification.",
    importantNotes: "Also covers animal husbandry and fisheries activities under an extended KCC scheme.",
    officialUrl: "https://www.myscheme.gov.in/schemes/kcc"
  },
  {
    id: "soil-health-card",
    name: "Soil Health Card Scheme",
    type: "central",
    department: "Ministry of Agriculture & Farmers Welfare",
    shortDescription: "Free soil testing with crop-wise fertiliser recommendations to improve yield and cut input cost.",
    objective: "To promote soil-test-based, balanced use of fertilisers so farmers get better yield at lower input cost.",
    benefitSummary: "Free soil test + fertiliser advisory",
    benefitDetail: "A free Soil Health Card every 2 years with nutrient status and crop-wise fertiliser/lime recommendations for your specific plot.",
    eligibility: {
      states: ["All India"],
      categories: ["Marginal Farmer", "Small Farmer", "Other"],
      crops: ["All"],
      landSize: { min: 0, max: Infinity },
      verifyNote: null
    },
    documents: ["Aadhaar card", "Land records"],
    applicationProcess: "Contact your local Krishi Vigyan Kendra (KVK) or block agriculture office to have your soil sample collected and tested free of cost.",
    importantNotes: "Card is reissued every 2 years — testing again after each cycle keeps recommendations accurate.",
    officialUrl: "https://soilhealth.dac.gov.in"
  },
  {
    id: "up-kisan-durghatna",
    name: "UP Mukhyamantri Kisan Evam Sarvhit Bima Yojana",
    type: "state",
    department: "Uttar Pradesh Department of Agriculture",
    shortDescription: "Accident insurance cover for farmers and farm labourers registered in Uttar Pradesh.",
    objective: "To provide financial protection to farming families in Uttar Pradesh in the event of accidental death or disability of the earning farm member.",
    benefitSummary: "Up to ₹5 lakh accident cover",
    benefitDetail: "One-time compensation of up to ₹5 lakh to the nominee in case of accidental death, with graded compensation for permanent or partial disability.",
    eligibility: {
      states: ["Uttar Pradesh"],
      categories: ["Marginal Farmer", "Small Farmer", "Other"],
      crops: ["All"],
      landSize: { min: 0, max: Infinity },
      verifyNote: "Residency and land record must be verified at the tehsil office."
    },
    documents: ["Aadhaar card", "UP domicile/residence proof", "Land records", "Bank passbook"],
    applicationProcess: "Apply through the UP Agriculture Department portal or at the local tehsil/block office with domicile and land proof.",
    importantNotes: "Only available to farmers with a valid Uttar Pradesh land record — not portable to other states.",
    officialUrl: "https://upagriculture.com"
  },
  {
    id: "up-sugarcane-subsidy",
    name: "UP Sugarcane Development Scheme",
    type: "state",
    department: "Uttar Pradesh Sugarcane Development Department",
    shortDescription: "Subsidised sugarcane seed, drip irrigation, and mechanisation support for cane growers in UP.",
    objective: "To raise sugarcane productivity and quality in Uttar Pradesh through subsidised inputs and modern cultivation practices.",
    benefitSummary: "Up to 50% subsidy on inputs",
    benefitDetail: "Subsidy of 40–50% on certified seed, drip irrigation sets, and small farm machinery specific to sugarcane cultivation, capped per hectare.",
    eligibility: {
      states: ["Uttar Pradesh"],
      categories: ["Marginal Farmer", "Small Farmer", "Other"],
      crops: ["Sugarcane"],
      landSize: { min: 0, max: Infinity },
      verifyNote: "Cane area must be registered with the local sugar mill / cane society."
    },
    documents: ["Aadhaar card", "Land records", "Cane society (Sahkari Ganna Samiti) registration"],
    applicationProcess: "Apply through your local cane society (Ganna Samiti) or the UP Cane Department's e-ganna portal.",
    importantNotes: "Subsidy is disbursed after field verification by the cane department inspector.",
    officialUrl: "https://caneup.in"
  },
  {
    id: "nfsm-wheat",
    name: "National Food Security Mission – Wheat",
    type: "crop",
    department: "Ministry of Agriculture & Farmers Welfare",
    shortDescription: "Support for wheat growers to raise productivity through better seed, tools, and demonstrations.",
    objective: "To increase wheat production and productivity through area expansion, high-yield seed distribution, and farm-level demonstrations.",
    benefitSummary: "Seed & input subsidy for wheat",
    benefitDetail: "Subsidised certified wheat seed (up to 50% of cost), support for micro-nutrients, and free cropping demonstrations on farmer fields.",
    eligibility: {
      states: ["All India"],
      categories: ["Marginal Farmer", "Small Farmer", "Other"],
      crops: ["Wheat"],
      landSize: { min: 0, max: 5 },
      verifyNote: "Only applicable in districts notified under the Mission for the current season."
    },
    documents: ["Aadhaar card", "Land records", "Bank passbook"],
    applicationProcess: "Apply through the district agriculture office during the seed distribution window announced before the Rabi sowing season.",
    importantNotes: "Priority is given to marginal and small farmers with less than 5 acres of land.",
    officialUrl: "https://nfsm.gov.in"
  },
  {
    id: "rkvy-potato-cluster",
    name: "RKVY Potato Cluster Development",
    type: "crop",
    department: "Rashtriya Krishi Vikas Yojana, Ministry of Agriculture",
    shortDescription: "Cluster-based support for potato growers, from cold-storage linkage to certified seed.",
    objective: "To develop potato cultivation clusters with better seed, storage, and market linkage for higher farmer income.",
    benefitSummary: "Cluster subsidy + cold-storage linkage",
    benefitDetail: "Subsidy on certified potato seed and part-funding for shared cold-storage access within designated potato clusters.",
    eligibility: {
      states: ["Uttar Pradesh", "West Bengal", "Punjab", "Bihar"],
      categories: ["Marginal Farmer", "Small Farmer", "Other"],
      crops: ["Potato"],
      landSize: { min: 0, max: Infinity },
      verifyNote: "Your village must fall within a notified potato cluster."
    },
    documents: ["Aadhaar card", "Land records", "Cluster/FPO membership proof"],
    applicationProcess: "Apply through your local Farmer Producer Organisation (FPO) or the district horticulture office managing the cluster.",
    importantNotes: "Benefits are routed through the cluster's FPO rather than paid individually.",
    officialUrl: "https://rkvy.nic.in"
  }
];
