export interface ImageLabel {
  description: string;
  score: number;
}

export interface TextAnnotation {
  description: string;
}

export interface ColorInfo {
  color: { red: number; green: number; blue: number };
  score: number;
  pixelFraction: number;
}

export interface DetectedObject {
  name: string;
  score: number;
  count?: number;
}

export interface ImageAnalysisResult {
  labels: ImageLabel[];
  texts: TextAnnotation[];
  colors: ColorInfo[];
  objects: DetectedObject[];
  description: string;
  imageWidth: number;
  imageHeight: number;
  fileSize: number;
  fileName: string;
  mimeType: string;
  personCount: number;
}
