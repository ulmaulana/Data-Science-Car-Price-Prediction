export type NumericFeatureConfig = {
  min: number;
  max: number;
  default: number;
  median: number;
};

export type CategoricalFeatureConfig = {
  options: string[];
  default: string;
};

export type FeatureConfig = {
  numeric: Record<string, NumericFeatureConfig>;
  categorical: Record<string, CategoricalFeatureConfig>;
};

export type ModelMetadata = {
  project_name: string;
  model_name: string;
  target: string;
  target_unit: string;
  features: string[];
  numeric_features: string[];
  categorical_features: string[];
  rmse: number;
  r2_score: number;
  train_size: number;
  test_size: number;
  train_test_split: string;
  random_state: number;
  dataset_path: string;
  exported_at: string;
};

export type TopCar = {
  Manufacturer: string;
  Model: string;
  Vehicle_type: string;
  Sales_in_thousands: number;
  Price_in_thousands: number;
  Engine_size: number;
  Horsepower: number;
  Wheelbase: number;
  Width: number;
  Length: number;
  Curb_weight: number;
  Fuel_capacity: number;
  Fuel_efficiency: number;
  Power_perf_factor: number;
};

export type RecommendationStats = {
  basis: string;
  predicted_price_in_thousands: number;
  predicted_price_usd: number;
  recommended_specs: Record<string, string | number>;
};

export type PredictionInput = Record<string, string | number>;

export type PredictionResponse = {
  success: boolean;
  prediction: number;
  raw_prediction?: number;
  prediction_label: string;
  unit: string;
  input: PredictionInput;
  model: {
    name: string;
    rmse: number;
    r2_score: number;
  };
  message?: string;
};
