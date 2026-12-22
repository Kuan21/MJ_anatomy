// 血流走向動畫的資料格式：動畫只吃「血管上下游連接資料」，與模型和畫面分離。
export type VesselKind = 'artery' | 'vein';
export type Pt = [number, number, number];

/** 一條血管（一段）。上下游以名稱指向其他血管，名稱與網站結構名稱相同。 */
export interface FlowVessel {
  /** 結構名稱（英文，與模型一致，左右為 Left／Right）。 */
  name: string;
  kind: VesselKind;
  /** 血流方向的上游血管名稱。動脈離心：上游在心臟側；靜脈向心：上游在末梢側。 */
  upstream: string[];
  /** 血流方向的下游血管名稱。 */
  downstream: string[];
  /** 吻合：與哪些血管互相匯合（兩邊的血流在此交會，不畫成單向沖過）。 */
  anastomosis?: string[];
  /** 起點有變異時的說明（資訊卡註明）；沒有變異不填。 */
  variation?: string;
  /** 模型在這段與上下游的接口是否相連。false 表示斷開，動畫不得在該處顯示流動。 */
  connected: boolean;
  /** 斷開時寫明是哪一側接口斷開與原因，用於「待修接口清單」。 */
  gap?: {side: 'upstream' | 'downstream'; with: string; reason: string}[];
}

export interface FlowData {
  version: 1;
  vessels: FlowVessel[];
}

/** 沿中心線的路徑：由模型取出，點由上游走向下游。 */
export interface Centerline {
  name: string;
  points: Pt[];
}

/** 動畫的一段流動：沿一條血管，從 start 走到 end（0–1 為該血管的弧長比例）。 */
export interface FlowSegment {
  vessel: string;
  kind: VesselKind;
  /** 起始延遲（秒，播放時間軸上的位置）。 */
  delay: number;
  /** 走完這一段的秒數（速度 1 倍時）。 */
  duration: number;
  /** 兩側匯合：true 時畫「兩邊流向交會點」而不是單向沖過。 */
  meet?: boolean;
}

export interface FlowPlan {
  segments: FlowSegment[];
  /** 整個計畫的總長（秒）。 */
  total: number;
  /** 因模型斷開而沒有顯示流動的連接，供介面與檢查列出。 */
  skipped: {from: string; to: string; reason: string}[];
}

export interface FlowOptions {
  /** 只顯示動脈或靜脈；預設兩者。 */
  kinds?: VesselKind[];
  /** 只走到這個深度（沿下游），預設不限。 */
  maxDepth?: number;
  /** 每條血管預設流動秒數。 */
  secondsPerVessel?: number;
}
