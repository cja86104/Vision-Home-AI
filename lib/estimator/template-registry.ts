// =============================================================================
// VISION HOME AI - ESTIMATOR TEMPLATE TYPES
// =============================================================================
// Complete type definitions for the real-time cost estimator system
// Supports dynamic forms, web scraping, and AI-powered price extraction

// =============================================================================
// PROJECT TYPE IDENTIFIERS
// =============================================================================

export type EstimatorProjectType =
  | 'siding'
  | 'roofing'
  | 'driveway'
  | 'deck'
  | 'fire_pit'
  | 'windows'
  | 'doors'
  | 'exterior_paint'
  | 'fencing'
  | 'patio'
  | 'landscaping'
  | 'gutters'
  | 'garage_door';

// =============================================================================
// FORM FIELD TYPES
// =============================================================================

export type FieldType =
  | 'text'
  | 'number'
  | 'select'
  | 'multiselect'
  | 'checkbox'
  | 'radio'
  | 'range'
  | 'dimensions'
  | 'calculated';

export interface SelectOption {
  value: string;
  label: string;
  priceModifier?: number; // Multiplier or flat addition
  priceModifierType?: 'multiplier' | 'flat';
  searchTerms?: string[]; // For web scraping queries
  defaultUnitPrice?: number; // Fallback if scraping fails
}

export interface FieldValidation {
  required?: boolean;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  patternMessage?: string;
  customValidator?: string; // Function name for complex validation
}

export interface FieldDependency {
  field: string; // The field this depends on
  operator: 'equals' | 'notEquals' | 'in' | 'notIn' | 'greaterThan' | 'lessThan' | 'truthy' | 'falsy';
  value: string | number | boolean | string[];
}

export interface DimensionFieldConfig {
  widthLabel?: string;
  heightLabel?: string;
  lengthLabel?: string;
  depthLabel?: string;
  unit: 'feet' | 'inches' | 'sqft' | 'linear_feet';
  calculateArea?: boolean;
  calculateVolume?: boolean;
}

export interface RangeFieldConfig {
  min: number;
  max: number;
  step: number;
  unit?: string;
  showValue?: boolean;
}

export interface TemplateField {
  id: string;
  type: FieldType;
  label: string;
  description?: string;
  placeholder?: string;
  defaultValue?: string | number | boolean | string[];
  validation?: FieldValidation;
  dependencies?: FieldDependency[]; // Show field only if conditions met
  options?: SelectOption[]; // For select, multiselect, radio
  dimensionConfig?: DimensionFieldConfig; // For dimensions type
  rangeConfig?: RangeFieldConfig; // For range type
  calculation?: string; // Formula for calculated fields (e.g., "width * height")
  affectsPrice?: boolean; // If this field affects price calculation
  pricingCategory?: 'material' | 'labor' | 'equipment' | 'permit' | 'other';
  sortOrder: number;
  group?: string; // For grouping related fields
}

// =============================================================================
// TEMPLATE GROUPS & SECTIONS
// =============================================================================

export interface FieldGroup {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  sortOrder: number;
}

export interface TemplateSection {
  id: string;
  label: string;
  description?: string;
  groups: FieldGroup[];
}

// =============================================================================
// COMPLETE TEMPLATE DEFINITION
// =============================================================================

export interface EstimatorTemplate {
  id: EstimatorProjectType;
  name: string;
  description: string;
  icon: string;
  category: 'exterior' | 'outdoor' | 'landscaping' | 'interior';
  estimatedDurationDays: { min: number; max: number };
  typicalROI: number; // 0-1 representing percentage
  permitRequired: boolean;
  sections?: TemplateSection[];
  groups?: FieldGroup[];
  fields: TemplateField[];
  pricingDefaults: PricingDefaults;
  searchConfig: TemplateSearchConfig;
}

// =============================================================================
// PRICING CONFIGURATION
// =============================================================================

export interface PricingDefaults {
  baseUnit: 'sqft' | 'linear_ft' | 'unit' | 'cubic_yard';
  laborRatePerHour: { min: number; max: number };
  hoursPerUnit: { min: number; max: number };
  wasteFactor: number; // e.g., 1.10 for 10% waste
  permitCostEstimate: { flat: number; percentOfTotal: number };
  contingencyPercent: number;
  markupPercent: number; // Contractor markup
}

export interface TemplateSearchConfig {
  primaryMaterialSearches: MaterialSearchQuery[];
  secondaryMaterialSearches?: MaterialSearchQuery[];
  equipmentSearches?: EquipmentSearchQuery[];
}

export interface MaterialSearchQuery {
  id: string;
  name: string;
  stores: ('home_depot' | 'lowes' | 'menards' | 'ace')[];
  searchTerms: string[];
  fallsBackTo?: string; // Another query ID if this fails
  unitType: 'each' | 'sqft' | 'linear_ft' | 'bundle' | 'box' | 'bag' | 'gallon';
  coveragePerUnit?: number; // How much area/length one unit covers
  fallbackPrice?: number;
}

export interface EquipmentSearchQuery {
  id: string;
  name: string;
  rentalDuration: 'hourly' | 'daily' | 'weekly';
  searchTerms: string[];
  fallbackPrice: number;
}

// =============================================================================
// SCRAPED PRICING DATA
// =============================================================================

export interface ScrapedProduct {
  id: string;
  name: string;
  brand: string;
  sku: string;
  price: number;
  unit: string;
  inStock: boolean;
  url: string;
  imageUrl?: string;
  store: 'home_depot' | 'lowes' | 'menards' | 'ace';
  scrapedAt: string;
  specifications?: Record<string, string>;
  coverageArea?: number;
  coverageUnit?: string;
}

export interface ScrapedPricingResult {
  query: MaterialSearchQuery | EquipmentSearchQuery;
  products: ScrapedProduct[];
  selectedProduct?: ScrapedProduct;
  averagePrice: number;
  minPrice: number;
  maxPrice: number;
  scrapedAt: string;
  success: boolean;
  error?: string;
}

export interface PricingCache {
  productType: string;
  region: string;
  data: ScrapedPricingResult;
  cachedAt: string;
  expiresAt: string;
}

// =============================================================================
// LABOR RATE DATA
// =============================================================================

export interface LaborRate {
  tradeType: string;
  region: string;
  state: string;
  zipCodePrefix?: string;
  hourlyRate: { min: number; avg: number; max: number };
  source: string;
  lastUpdated: string;
}

export interface RegionalLaborData {
  region: string;
  state: string;
  city?: string;
  zipCode?: string;
  laborMultiplier: number;
  materialMultiplier: number;
  permitMultiplier: number;
  trades: LaborRate[];
  lastUpdated: string;
}

// =============================================================================
// FORM SUBMISSION DATA
// =============================================================================

export interface EstimatorFormData {
  projectType: EstimatorProjectType;
  region: string;
  state: string;
  zipCode?: string;
  fields: Record<string, FieldValue>;
  submittedAt: string;
}

export type FieldValue = string | number | boolean | string[] | DimensionValue | null;

export interface DimensionValue {
  width?: number;
  height?: number;
  length?: number;
  depth?: number;
  area?: number;
  volume?: number;
  unit: string;
}

// =============================================================================
// COST CALCULATION TYPES
// =============================================================================

export interface MaterialLineItem {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  product?: ScrapedProduct;
  source: 'scraped' | 'fallback' | 'user_input';
}

export interface LaborLineItem {
  id: string;
  name: string;
  description?: string;
  hours: number;
  hourlyRate: number;
  totalPrice: number;
  trade?: string;
}

export interface EquipmentLineItem {
  id: string;
  name: string;
  description?: string;
  duration: number;
  durationUnit: 'hour' | 'day' | 'week';
  rentalRate: number;
  totalPrice: number;
}

export interface OtherCostLineItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: 'permit' | 'disposal' | 'delivery' | 'inspection' | 'misc';
}

export interface CostBreakdown {
  materials: {
    items: MaterialLineItem[];
    subtotal: number;
    wasteFactor: number;
    wasteAmount: number;
    total: number;
  };
  labor: {
    items: LaborLineItem[];
    subtotal: number;
    total: number;
  };
  equipment: {
    items: EquipmentLineItem[];
    total: number;
  };
  other: {
    items: OtherCostLineItem[];
    total: number;
  };
  contingency: {
    percent: number;
    amount: number;
  };
  markup: {
    percent: number;
    amount: number;
  };
  subtotalBeforeContingency: number;
  subtotalBeforeMarkup: number;
  grandTotal: number;
}

// =============================================================================
// FINAL ESTIMATE TYPES
// =============================================================================

export interface CostRange {
  low: number;
  mid: number;
  high: number;
}

export interface EstimateResult {
  id: string;
  projectType: EstimatorProjectType;
  projectName: string;
  formData: EstimatorFormData;
  costBreakdown: CostBreakdown;
  
  // Summary costs
  materialCost: CostRange;
  laborCost: CostRange;
  equipmentCost: number;
  otherCosts: number;
  contingency: CostRange;
  totalCost: CostRange;
  
  // Per unit costs
  costPerUnit: CostRange;
  unit: string;
  quantity: number;
  
  // Timeline
  estimatedDays: CostRange;
  
  // ROI
  estimatedROI: number;
  estimatedValueAdd: CostRange;
  
  // Regional data
  region: string;
  state: string;
  zipCode?: string;
  laborMultiplier: number;
  materialMultiplier: number;
  
  // Metadata
  pricingSources: PricingSource[];
  calculatedAt: string;
  expiresAt: string;
  disclaimer: string;
  
  // Raw data for debugging/transparency
  scrapedPricing?: ScrapedPricingResult[];
  laborRates?: LaborRate[];
}

export interface PricingSource {
  type: 'scraped' | 'cached' | 'fallback' | 'user';
  store?: string;
  url?: string;
  lastUpdated: string;
}

// =============================================================================
// SAVED ESTIMATE (DATABASE)
// =============================================================================

export interface SavedEstimate {
  id: string;
  userId: string;
  projectId?: string;
  transformationId?: string;
  estimate: EstimateResult;
  notes?: string;
  status: 'draft' | 'active' | 'completed' | 'archived';
  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// API REQUEST/RESPONSE TYPES
// =============================================================================

export interface ScrapeRequest {
  projectType: EstimatorProjectType;
  materials: MaterialSearchQuery[];
  equipment?: EquipmentSearchQuery[];
  region: string;
  state: string;
  zipCode?: string;
}

export interface ScrapeResponse {
  success: boolean;
  results: ScrapedPricingResult[];
  laborRates: LaborRate[];
  cached: boolean;
  processingTime: number;
  errors?: string[];
}

export interface CalculateRequest {
  formData: EstimatorFormData;
  pricingData?: ScrapedPricingResult[];
  laborRates?: LaborRate[];
  useCache?: boolean;
}

export interface CalculateResponse {
  success: boolean;
  estimate: EstimateResult;
  errors?: string[];
}

export interface SaveEstimateRequest {
  estimate: EstimateResult;
  projectId?: string;
  notes?: string;
}

export interface SaveEstimateResponse {
  success: boolean;
  savedEstimate: SavedEstimate;
  error?: string;
}

// =============================================================================
// DEEPSEEK AI TYPES
// =============================================================================

export interface DeepSeekPriceExtractionRequest {
  html: string;
  productType: string;
  searchTerms: string[];
  targetUnit: string;
}

export interface DeepSeekPriceExtractionResponse {
  products: ExtractedProduct[];
  confidence: number;
  processingTime: number;
}

export interface ExtractedProduct {
  name: string;
  brand?: string;
  price: number;
  originalPrice?: number;
  unit: string;
  sku?: string;
  inStock: boolean;
  specifications?: Record<string, string>;
  confidence: number;
}

// =============================================================================
// TEMPLATE REGISTRY TYPES
// =============================================================================

export interface TemplateRegistry {
  templates: Map<EstimatorProjectType, EstimatorTemplate>;
  get(type: EstimatorProjectType): EstimatorTemplate | undefined;
  getAll(): EstimatorTemplate[];
  getByCategory(category: string): EstimatorTemplate[];
}

// =============================================================================
// FORM STATE TYPES
// =============================================================================

export interface FieldError {
  field: string;
  message: string;
}

export interface FormState {
  values: Record<string, FieldValue>;
  errors: FieldError[];
  touched: Set<string>;
  isValid: boolean;
  isSubmitting: boolean;
  isDirty: boolean;
}

export interface FieldState {
  value: FieldValue;
  error?: string;
  touched: boolean;
  visible: boolean; // Based on dependencies
  disabled: boolean;
}

// =============================================================================
// UI COMPONENT PROPS
// =============================================================================

export interface TemplateFormProps {
  template: EstimatorTemplate;
  initialValues?: Record<string, FieldValue>;
  onSubmit: (data: EstimatorFormData) => void;
  onFieldChange?: (fieldId: string, value: FieldValue) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export interface PriceBreakdownProps {
  estimate: EstimateResult;
  showLineItems?: boolean;
  expandedSections?: string[];
  onSectionToggle?: (section: string) => void;
}

export interface EstimateSummaryProps {
  estimate: EstimateResult;
  onSave?: () => void;
  onShare?: () => void;
  onPrint?: () => void;
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type TemplateFieldsMap = Record<string, TemplateField>;

export type FormValues = Record<string, FieldValue>;

export type ValidationResult = {
  isValid: boolean;
  errors: FieldError[];
};
