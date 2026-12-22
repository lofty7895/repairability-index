export interface AssessmentFormValues {
  productName: string;
  brand: string;
  model: string;
  category: string;
  symptoms: string;
}

export type AssessmentFormField = keyof AssessmentFormValues;
export type AssessmentFieldErrors = Partial<Record<AssessmentFormField, string>>;

export const EMPTY_ASSESSMENT_FORM: AssessmentFormValues = {
  productName: "",
  brand: "",
  model: "",
  category: "",
  symptoms: "",
};

export const CATEGORY_OPTIONS = [
  "Smartphones",
  "Laptops",
  "Tablets",
  "Headphones",
  "Home Appliances",
  "Cameras",
  "Gaming Devices",
  "Other Electronics",
  "Other Products",
] as const;

export const SYMPTOM_IDEAS = [
  "Cracked screen",
  "Not charging",
  "No sound",
  "Overheating",
  "Won't turn on",
  "Physical damage",
] as const;

export function validateAssessmentFields(values: AssessmentFormValues): AssessmentFieldErrors {
  const errors: AssessmentFieldErrors = {};

  if (!values.productName.trim()) {
    errors.productName = "Enter the product name.";
  } else if (values.productName.trim().length < 2) {
    errors.productName = "Use at least 2 characters for the product name.";
  }

  if (!values.category.trim()) {
    errors.category = "Choose a category.";
  }

  if (!values.symptoms.trim()) {
    errors.symptoms = "Describe the problem or symptoms.";
  } else if (values.symptoms.trim().length < 5) {
    errors.symptoms = "Add a little more detail so the analysis has context.";
  }

  return errors;
}
