/**
 * Native media selection is not exercised by Node tests or the browser preview.
 * The real expo-image-picker package remains installed in native Expo builds.
 */
export interface ImagePickerAsset {
  uri: string;
  width: number;
  height: number;
  type?: 'image' | 'video' | 'livePhoto' | 'pairedVideo' | null;
  fileName?: string | null;
  fileSize?: number | null;
  mimeType?: string | null;
  duration?: number | null;
}
export interface ImagePickerResult { canceled: boolean; assets: ImagePickerAsset[]; }
export async function launchCameraAsync(): Promise<ImagePickerResult> { return { canceled: true, assets: [] }; }
export async function launchImageLibraryAsync(): Promise<ImagePickerResult> { return { canceled: true, assets: [] }; }
