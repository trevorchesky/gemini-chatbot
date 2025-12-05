import { Attachment } from '../types';

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the Data URL prefix (e.g., "data:image/png;base64,") to get raw base64
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const processFile = async (file: File): Promise<Attachment> => {
  const base64Data = await fileToBase64(file);
  
  let previewUrl: string | undefined = undefined;
  if (file.type.startsWith('image/')) {
    previewUrl = URL.createObjectURL(file);
  }

  return {
    name: file.name,
    mimeType: file.type,
    data: base64Data,
    previewUrl
  };
};

export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const getFileIconName = (mimeType: string): string => {
  if (mimeType.includes('pdf')) return 'file-text';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'file-type-doc';
  if (mimeType.includes('image')) return 'image';
  return 'file';
};
