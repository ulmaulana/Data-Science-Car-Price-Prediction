import featureConfig from "../data/feature_config.json";
import modelMetadata from "../data/model_metadata.json";
import recommendationStats from "../data/recommendation_stats.json";
import topCars from "../data/top_10_cars.json";
import type { FeatureConfig, ModelMetadata, RecommendationStats, TopCar } from "./types";

export function getFeatureConfig(): FeatureConfig {
  return featureConfig as FeatureConfig;
}

export function getModelMetadata(): ModelMetadata {
  return modelMetadata as ModelMetadata;
}

export function getRecommendationStats(): RecommendationStats {
  return recommendationStats as RecommendationStats;
}

export function getTopCars(): TopCar[] {
  return topCars as TopCar[];
}
