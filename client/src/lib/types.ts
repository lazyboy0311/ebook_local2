/**
 * E-Book Viewer Core Types
 * Defines data structures for works, pages, and reading state
 */

export interface Work {
  id: string;
  name: string;
  folderHandle: FileSystemDirectoryHandle;
  coverImage?: string; // Base64 encoded
  coverFile?: File;
  textContent?: string;
  imageFiles: File[];
  totalPages: number;
}

export interface Page {
  type: 'image' | 'text';
  content: string; // Base64 for images, text for text pages
  pageNumber: number;
}

export interface ReadingState {
  workId: string;
  currentPage: number;
  lastReadDate: number;
  fontSize: number;
  lineHeight: number;
  theme: 'light' | 'dark';
}

export interface LibraryState {
  works: Work[];
  selectedWorkId?: string;
  selectedFolderHandle?: FileSystemDirectoryHandle;
}
