/**
 * Product-related enums and fixed select options (pharmacy / inventory UI).
 */
export enum SaltComposition {
  Paracetamol = 'paracetamol',
  Ibuprofen = 'ibuprofen',
  Amoxicillin = 'amoxicillin',
  Metformin = 'metformin',
  Omeprazole = 'omeprazole',
  Losartan = 'losartan',
  Atorvastatin = 'atorvastatin',
  Amlodipine = 'amlodipine',
  Ciprofloxacin = 'ciprofloxacin',
  Azithromycin = 'azithromycin',
  Other = 'other',
}

export enum StorageCondition {
  RoomTemperature = 'room_temp',
  Cool = 'cool',
  Refrigerated = 'refrigerated',
  Frozen = 'frozen',
  Dry = 'dry',
  ProtectFromLight = 'protected_light',
  Other = 'other',
}

export enum IndustryType {
  Pharmacy = 'pharmacy',
  Grocery = 'grocery',
  Restaurant = 'restaurant',
  Hardware = 'hardware',
  SpareParts = 'spare_parts',
  Retail = 'retail',
  Wholesale = 'wholesale',
}

export enum ProductType {
  Single = 'single',
  Variant = 'variant',
  Combo = 'combo',
  Service = 'service',
  Manufactured = 'manufactured',
}

export interface ProductSelectOption {
  value: string;
  label: string;
}

export interface IndustryTypeOption {
  value: number;
  industryType: string;
  key: IndustryType;
}

export interface SaltCompositionOption {
  value: number;
  saltComposition: string;
  key: '' | SaltComposition;
}

export interface StorageConditionOption {
  value: number;
  storageCondition: string;
  key: '' | StorageCondition;
}

export const ProductEnum = {
  SaltComposition,
  StorageCondition,
  IndustryType,
  ProductType,

  industryTypeOptions: [
    { value: 1, industryType: 'Pharmacy', key: IndustryType.Pharmacy },
    { value: 2, industryType: 'Grocery', key: IndustryType.Grocery },
    { value: 3, industryType: 'Restaurant', key: IndustryType.Restaurant },
    { value: 4, industryType: 'Hardware', key: IndustryType.Hardware },
    { value: 5, industryType: 'Spare Parts', key: IndustryType.SpareParts },
    { value: 6, industryType: 'Retail', key: IndustryType.Retail },
    { value: 7, industryType: 'Wholesale', key: IndustryType.Wholesale },
  ] satisfies readonly IndustryTypeOption[],

  productTypeOptions: [
    { value: ProductType.Single, label: 'Single' },
    { value: ProductType.Variant, label: 'Variant' },
    { value: ProductType.Combo, label: 'Combo' },
    { value: ProductType.Service, label: 'Service' },
    { value: ProductType.Manufactured, label: 'Manufactured' },
  ] satisfies readonly ProductSelectOption[],

  saltCompositionOptions: [
    { value: 1, saltComposition: 'Paracetamol', key: SaltComposition.Paracetamol },
    { value: 2, saltComposition: 'Ibuprofen', key: SaltComposition.Ibuprofen },
    { value: 3, saltComposition: 'Amoxicillin', key: SaltComposition.Amoxicillin },
    { value: 4, saltComposition: 'Metformin', key: SaltComposition.Metformin },
    { value: 5, saltComposition: 'Omeprazole', key: SaltComposition.Omeprazole },
    { value: 6, saltComposition: 'Losartan', key: SaltComposition.Losartan },
    { value: 7, saltComposition: 'Atorvastatin', key: SaltComposition.Atorvastatin },
    { value: 8, saltComposition: 'Amlodipine', key: SaltComposition.Amlodipine },
    { value: 9, saltComposition: 'Ciprofloxacin', key: SaltComposition.Ciprofloxacin },
    { value: 10, saltComposition: 'Azithromycin', key: SaltComposition.Azithromycin },
    { value: 11, saltComposition: 'Other', key: SaltComposition.Other },
  ] satisfies readonly SaltCompositionOption[],

  storageConditionOptions: [
    { value: 1, storageCondition: 'Room Temperature', key: StorageCondition.RoomTemperature },
    { value: 2, storageCondition: 'Cool / 15–25°C', key: StorageCondition.Cool },
    { value: 3, storageCondition: 'Refrigerated (2–8°C)', key: StorageCondition.Refrigerated },
    { value: 4, storageCondition: 'Frozen', key: StorageCondition.Frozen },
    { value: 5, storageCondition: 'Dry Place', key: StorageCondition.Dry },
    { value: 6, storageCondition: 'Protect from Light', key: StorageCondition.ProtectFromLight },
    { value: 7, storageCondition: 'Other', key: StorageCondition.Other },
  ] satisfies readonly StorageConditionOption[],
} as const;
