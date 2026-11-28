export interface DocumentItem {
  id: string;
  name: string;
  file: File;
  type: 'pdf' | 'doc' | 'docx';
  pageCount: number;
  size: number;
  arrayBuffer: ArrayBuffer;
  firstPageThumbnail: string;
  convertedViaDrive?: boolean;
  batchDelayIndex?: number;
}

export interface ExportSettings {
  fileName: string;
  quality: 'standard' | 'high' | 'compressed';
}
