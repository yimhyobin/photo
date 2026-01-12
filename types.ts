
export interface ImageState {
  original: string | null;
  result: string | null;
  loading: boolean;
  error: string | null;
  statusMessage: string;
}

export enum ProfessionStyle {
  BUSINESS = "Business Professional (Suit)",
  CASUAL_BUSINESS = "Business Casual",
  CREATIVE = "Creative Professional",
  ACADEMIC = "Academic / Formal"
}
