/**
 * File System Utilities
 * Handles folder selection, work recognition, and file reading
 */

import { Work } from './types';

const WORK_FOLDER_PATTERN = /^\[소설\]\s+(.+)$/;
const IMAGE_PATTERN = /^(\d+)\.png$/i;
const TEXT_PATTERN = /\.txt$/i;

/**
 * Request folder access from user
 */
export async function selectFolder(): Promise<any> {
  try {
    const dirHandle = await (window as any).showDirectoryPicker();
    return dirHandle;
  } catch (error) {
    if ((error as Error).name === 'AbortError') {
      return null;
    }
    throw error;
  }
}

/**
 * Recognize works in selected folder
 * Looks for folders matching pattern: [소설] Title
 */
export async function recognizeWorks(folderHandle: any): Promise<Work[]> {
  const works: Work[] = [];

  try {
    for await (const [folderName, entry] of (folderHandle as any).entries()) {
      if (entry.kind === 'directory') {
        const match = folderName.match(WORK_FOLDER_PATTERN);

        if (match) {
          const workName = match[1];

          const work: Work = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: workName,
            folderHandle: entry,
            imageFiles: [],
            totalPages: 0,
          };

          // Load cover image and text content
          await loadWorkContent(work);
          works.push(work);
        }
      }
    }
  } catch (error) {
    console.error('Error recognizing works:', error);
  }

  return works;
}

/**
 * Load work content: cover image (0.png), text files, and other images
 */
async function loadWorkContent(work: Work): Promise<void> {
  const imageMap = new Map<number, File>();
  let textContent = '';

  try {
    for await (const [fileName, entry] of (work.folderHandle as any).entries()) {
      if (entry.kind === 'file') {
        const file = await entry.getFile();

        // Recognize cover image (0.png)
        if (file.name === '0.png') {
          work.coverFile = file;
          work.coverImage = await fileToBase64(file);
        }

        // Recognize other images (1.png, 2.png, ...)
        const imageMatch = file.name.match(IMAGE_PATTERN);
        if (imageMatch) {
          const pageNum = parseInt(imageMatch[1], 10);
          if (pageNum > 0) {
            imageMap.set(pageNum, file);
          }
        }

        // Recognize text files
        if (TEXT_PATTERN.test(file.name)) {
          const content = await file.text();
          textContent += (textContent ? '\n\n' : '') + content;
        }
      }
    }

    // Sort images by page number
    work.imageFiles = Array.from(imageMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([_, file]) => file);

    work.textContent = textContent;

    // Calculate total pages: images + text pages
    // Text pages are calculated based on approximate lines per page
    const textPages = textContent ? Math.ceil(textContent.length / 2000) : 0;
    work.totalPages = work.imageFiles.length + textPages;
  } catch (error) {
    console.error(`Error loading work content for ${work.name}:`, error);
  }
}

/**
 * Convert File to Base64 string
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Get image as Base64 from File
 */
export function getImageBase64(file: File): Promise<string> {
  return fileToBase64(file);
}

/**
 * Paginate text content
 * Splits text into pages based on character count
 */
export function paginateText(
  text: string,
  charsPerPage: number = 2000
): string[] {
  const pages: string[] = [];
  for (let i = 0; i < text.length; i += charsPerPage) {
    pages.push(text.substring(i, i + charsPerPage));
  }
  return pages;
}
