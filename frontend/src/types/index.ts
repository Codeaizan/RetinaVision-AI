export interface VascularMetrics {
  vessel_density: number | null;
  centerline_pixels: number | null;
  branching_points: number | null;
  avg_width: number | null;
  max_width?: number | null;
  avg_tortuosity?: number | null;
  max_tortuosity?: number | null;
  analyzed_segments?: number | null;
  skeleton_pixels?: number | null;
  average_width_px?: number | null;
  branch_clusters?: number | null;
}

export interface VascularFeaturesV2 {
  vessel_density: number;
  skeleton_pixels: number;
  average_width_px: number;
  branch_clusters: number;
}

export interface DifferenceStats {
  both_pixels: number;
  only_v2_pixels: number;
  only_v1_pixels: number;
  total_v1_pixels: number;
  total_v2_pixels: number;
  dice_agreement_pct: number;
  interpretation_note: string;
}

export interface ComparisonVisualizations {
  original: string;
  v1_segmentation: string;
  v2_segmentation: string;
  v1_overlay: string;
  v2_overlay: string;
  difference_visualization: string;
}

export interface Visualizations {
  original: string;
  preprocessed: string;
  segmentation: string;
  heatmap: string;
  overlay: string;
  skeleton: string;
}

export interface Telemetry {
  validation_ms?: number;
  preprocessing_ms?: number;
  inference_ms?: number;
  feature_extraction_ms?: number;
  recalculation_ms?: number;
  total_ms?: number;
  device?: string;
}

export interface AnalysisResponse {
  session_id: string;
  model_version: 'v2' | 'v1' | 'compare';
  model_name: string;
  source_name: string;
  dimensions: {
    width: number;
    height: number;
  };
  threshold: number;
  default_threshold: number;
  is_compare_mode: boolean;
  visualizations?: Visualizations;
  comparison_visualizations?: ComparisonVisualizations;
  features?: VascularFeaturesV2;
  features_v1?: VascularFeaturesV2;
  features_v2?: VascularFeaturesV2;
  difference_stats?: DifferenceStats;
  fov_coverage_pct?: number;
  telemetry: Telemetry;
}

export interface SampleImage {
  id: string;
  title: string;
  filename: string;
  description: string;
  image_url: string;
  width: number;
  height: number;
  has_mask: boolean;
}

export interface EpochHistoryV1 {
  epoch: number;
  train_loss: number;
  val_loss: number;
  train_dice: number;
  val_dice: number;
  learning_rate: number;
}

export interface EpochHistoryV2 {
  epoch: number;
  train_loss: number;
  val_loss: number;
  train_dice: number;
  val_dice: number;
  v1_patch_baseline: number;
}

export interface ConfusionMatrix {
  true_positive: number;
  false_positive: number;
  true_negative: number;
  false_negative: number;
  labels: {
    positive: string;
    negative: string;
  };
}

export interface RocPoint {
  threshold: number;
  fpr: number;
  tpr: number;
}

export interface PrPoint {
  recall: number;
  precision: number;
}

export interface TestVascularImage {
  image_id: string;
  vessel_density: number;
  centerline_pixels: number;
  branching_points: number;
  avg_width: number;
  max_width: number;
  avg_tortuosity: number;
  max_tortuosity: number;
}

export interface TestSummary {
  count: number;
  mean_density: number;
  min_density: number;
  max_density: number;
  mean_centerline: number;
  mean_branching_points: number;
  mean_width: number;
  mean_tortuosity: number;
}

export interface ClinicalTestV2 {
  patient: string;
  vessel_density: number;
  skeleton_pixels: number;
  avg_width: number;
  branch_clusters: number;
}

export interface ComparisonSummary {
  v1_full_image_pipeline_dice: number;
  v1_patch_validation_dice: number;
  v2_patch_validation_dice: number;
  patch_improvement_points: number;
  best_v2_epoch: number;
  default_threshold_v1: number;
  default_threshold_v2: number;
  dataset_info: {
    total_clinical_images: number;
    unique_patients: number;
    eyes_per_patient: number;
    clinical_training_images: number;
    clinical_validation_images: number;
    clinical_test_images: number;
    drive_training_images: number;
    drive_validation_images: number;
    total_source_training_images: number;
    training_method: string;
  };
  methodology_points: string[];
  rigor_statement: string;
}

export interface EvaluationData {
  history: EpochHistoryV1[];
  metrics: {
    best_val_dice: number;
    final_train_loss: number;
    final_val_loss: number;
    accuracy: number;
    sensitivity: number;
    specificity: number;
    precision: number;
    f1_score: number;
    iou_jaccard: number;
    roc_auc: number;
    pr_auc: number;
    dataset_name: string;
    train_samples: number;
    val_samples: number;
    test_samples: number;
    hardware: string;
    input_resolution: string;
    optimizer: string;
    loss_function: string;
    epochs_completed: number;
  };
  confusion_matrix: ConfusionMatrix;
  roc_curve: RocPoint[];
  pr_curve: PrPoint[];
  test_vascular_images?: TestVascularImage[];
  test_summary?: TestSummary;
  v2: {
    history: EpochHistoryV2[];
    performance: any;
    clinical_tests: ClinicalTestV2[];
    best_epoch: number;
    comparison: ComparisonSummary;
  };
  comparison_summary: ComparisonSummary;
  test_set_notice: string;
}
