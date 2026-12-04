import { SHAFI_SHIFA_40_DEPARTMENTS } from "./specialtyLabels";

/**
 * The 40 departments in 8 groups a family would recognise, so nobody has to scan 40 tiles to find
 * "a doctor for my child" or "something for sugar". Every one of the 40 keys sits in exactly one group
 * (checked in src/__tests__/roster/careClusters.test.ts). The medical/surgical split stays available too.
 *
 * Order: everyday needs first, cancer last, so the page opens on the common and the calm.
 */
export interface CareCluster {
  id: string;
  en: string;
  ur: string;
  /** Department keys from SHAFI_SHIFA_40_DEPARTMENTS, in the order they are shown. */
  departments: readonly string[];
}

export const CARE_CLUSTERS: readonly CareCluster[] = [
  {
    id: "everyday",
    en: "Everyday care & tests",
    ur: "روزمرہ علاج اور ٹیسٹ",
    departments: ["general_medicine", "infectious_diseases", "allergy", "immunology", "geriatrics", "radiology"],
  },
  {
    id: "women-children",
    en: "Women & children",
    ur: "خواتین اور بچے",
    departments: ["gynecology", "pediatrics", "pediatric_surgery"],
  },
  {
    id: "heart-breathing-sugar",
    en: "Heart, breathing & sugar",
    ur: "دل، سانس اور شوگر",
    departments: ["cardiology", "pulmonology", "endocrinology", "cardiac_surgery", "vascular_surgery"],
  },
  {
    id: "stomach-kidneys",
    en: "Stomach, liver & kidneys",
    ur: "معدہ، جگر اور گردے",
    departments: ["gastroenterology", "nephrology", "urology", "colorectal_surgery", "bariatric_surgery", "transplant_surgery"],
  },
  {
    id: "bones-surgery",
    en: "Bones, injuries & surgery",
    ur: "ہڈیاں، چوٹ اور سرجری",
    departments: ["orthopedics", "trauma_surgery", "physiotherapy", "rheumatology", "hand_surgery", "general_surgery", "anesthesiology"],
  },
  {
    id: "eyes-ent-skin-teeth",
    en: "Eyes, ENT, skin & teeth",
    ur: "آنکھ، کان ناک گلا، جلد اور دانت",
    departments: ["ophthalmology", "ent", "dermatology", "oral_maxillofacial", "plastic_surgery"],
  },
  {
    id: "brain-mind",
    en: "Brain, nerves & mind",
    ur: "دماغ، اعصاب اور ذہنی صحت",
    departments: ["neurology", "psychiatry", "neurosurgery"],
  },
  {
    id: "cancer-blood",
    en: "Cancer & blood",
    ur: "کینسر اور خون",
    departments: ["oncology", "hematology", "surgical_oncology", "gynecologic_oncology", "palliative_care"],
  },
];

/** The group a department belongs to, or undefined for keys outside the 40 (e.g. emergency_night). */
export function clusterForDepartment(key: string): CareCluster | undefined {
  return CARE_CLUSTERS.find((c) => c.departments.includes(key));
}

/** Keys of the 40 that are in no group, or in more than one. Empty when the grouping is complete. */
export function clusterGaps(): { missing: string[]; repeated: string[] } {
  const seen = new Map<string, number>();
  for (const c of CARE_CLUSTERS) for (const k of c.departments) seen.set(k, (seen.get(k) ?? 0) + 1);
  return {
    missing: SHAFI_SHIFA_40_DEPARTMENTS.filter((k) => !seen.has(k)),
    repeated: [...seen].filter(([, n]) => n > 1).map(([k]) => k),
  };
}
