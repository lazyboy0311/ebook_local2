/**
 * Reader Page
 * Main e-book reading interface with page navigation and animations
 */

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useLibrary } from '@/contexts/LibraryContext';
import { useLocation } from 'wouter';
import { PageFlip } from '@/components/PageFlip';
import { Button } from '@/components/ui/button';
import { paginateText, getImageBase64 } from '@/lib/fileSystem';
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Home,
  Settings,
} from 'lucide-react';

interface PageData {
  type: 'image' | 'text';
  content: string;
  pageNumber: number;
}

export default function Reader() {
  const { selectedWork, getReadingState, updateReadingState } = useLibrary();
  const [, setLocation] = useLocation();
  const [pages, setPages] = useState<PageData[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [lineHeight, setLineHeight] = useState(1.6);

  // Load reading state on mount
  useEffect(() => {
    if (!selectedWork) {
      setLocation('/');
      return;
    }

    const readingState = getReadingState(selectedWork.id);
    if (readingState) {
      setCurrentPageIndex(readingState.currentPage);
      setFontSize(readingState.fontSize);
      setLineHeight(readingState.lineHeight);
    }
  }, [selectedWork, getReadingState, setLocation]);

  // Load and prepare pages
  useEffect(() => {
    if (!selectedWork) return;

    const loadPages = async () => {
      const allPages: PageData[] = [];
      let pageNumber = 1;

      // Add image pages
      for (let i = 0; i < selectedWork.imageFiles.length; i++) {
        const imageBase64 = await getImageBase64(selectedWork.imageFiles[i]);
        allPages.push({
          type: 'image',
          content: imageBase64,
          pageNumber,
        });
        pageNumber++;
      }

      // Add text pages
      if (selectedWork.textContent) {
        const textPages = paginateText(selectedWork.textContent, 2000);
        textPages.forEach((text) => {
          allPages.push({
            type: 'text',
            content: text,
            pageNumber,
          });
          pageNumber++;
        });
      }

      setPages(allPages);
    };

    loadPages();
  }, [selectedWork]);

  // Save reading state
  useEffect(() => {
    if (!selectedWork || pages.length === 0) return;

    updateReadingState(selectedWork.id, {
      currentPage: currentPageIndex,
      fontSize,
      lineHeight,
    });
  }, [currentPageIndex, fontSize, lineHeight, selectedWork, updateReadingState, pages]);

  const currentPage = useMemo(
    () => pages[currentPageIndex],
    [pages, currentPageIndex]
  );

  const handleNextPage = useCallback(() => {
    if (isAnimating || currentPageIndex >= pages.length - 1) return;
    setIsAnimating(true);
    setCurrentPageIndex((prev) => prev + 1);
  }, [currentPageIndex, pages.length, isAnimating]);

  const handlePrevPage = useCallback(() => {
    if (isAnimating || currentPageIndex <= 0) return;
    setIsAnimating(true);
    setCurrentPageIndex((prev) => prev - 1);
  }, [currentPageIndex, isAnimating]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleNextPage();
      } else if (e.key === 'ArrowLeft') {
        handlePrevPage();
      } else if (e.key === 'Escape') {
        setShowMenu(false);
      }
    },
    [handleNextPage, handlePrevPage]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!selectedWork || pages.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full overflow-hidden bg-background">
      {/* Main Reader Area */}
      <div
        className="relative h-full w-full cursor-pointer select-none"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          if (x > rect.width * 0.7) {
            handleNextPage();
          } else if (x < rect.width * 0.3) {
            handlePrevPage();
          }
        }}
      >
        {/* Page Content */}
        {currentPage && (
          <PageFlip key={currentPageIndex}>
            <div className="h-full w-full flex items-center justify-center bg-background">
              {currentPage.type === 'image' ? (
                // Image Page
                <div className="relative h-full w-full">
                  <img
                    src={currentPage.content}
                    alt={`Page ${currentPage.pageNumber}`}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                // Text Page
                <div
                  className="h-full w-full overflow-y-auto p-8 md:p-12"
                  style={{
                    fontSize: `${fontSize}px`,
                    lineHeight: lineHeight,
                  }}
                >
                  <div className="max-w-2xl mx-auto text-foreground whitespace-pre-wrap break-words">
                    {currentPage.content}
                  </div>
                </div>
              )}
            </div>
          </PageFlip>
        )}

        {/* Navigation Hints */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Left Click Area Hint */}
          {currentPageIndex > 0 && (
            <div className="absolute left-0 top-0 h-full w-1/3 opacity-0 hover:opacity-10 transition-opacity bg-foreground rounded-r-lg" />
          )}
          {/* Right Click Area Hint */}
          {currentPageIndex < pages.length - 1 && (
            <div className="absolute right-0 top-0 h-full w-1/3 opacity-0 hover:opacity-10 transition-opacity bg-foreground rounded-l-lg" />
          )}
        </div>
      </div>

      {/* Top Control Bar */}
      <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/40 to-transparent p-3 md:p-4 flex items-center justify-between z-10 transition-opacity duration-300 hover:opacity-100">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation('/')}
          className="text-white hover:bg-white/20 h-9 w-9 md:h-10 md:w-10"
        >
          <Home className="h-4 w-4 md:h-5 md:w-5" />
        </Button>

        <h2 className="text-white font-semibold truncate flex-1 text-center px-2 md:px-4 text-sm md:text-base">
          {selectedWork.name}
        </h2>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowMenu(!showMenu)}
          className="text-white hover:bg-white/20 h-9 w-9 md:h-10 md:w-10"
        >
          {showMenu ? (
            <X className="h-4 w-4 md:h-5 md:w-5" />
          ) : (
            <Menu className="h-4 w-4 md:h-5 md:w-5" />
          )}
        </Button>
      </div>

      {/* Bottom Control Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/40 to-transparent p-3 md:p-4 flex items-center justify-between z-10 transition-opacity duration-300 hover:opacity-100">
        <Button
          variant="ghost"
          size="icon"
          onClick={handlePrevPage}
          disabled={currentPageIndex === 0 || isAnimating}
          className="text-white hover:bg-white/20 disabled:opacity-50 h-9 w-9 md:h-10 md:w-10"
        >
          <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
        </Button>

        <div className="text-white text-xs md:text-sm font-medium">
          {currentPageIndex + 1} / {pages.length}
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={handleNextPage}
          disabled={currentPageIndex === pages.length - 1 || isAnimating}
          className="text-white hover:bg-white/20 disabled:opacity-50 h-9 w-9 md:h-10 md:w-10"
        >
          <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
        </Button>
      </div>

      {/* Side Menu */}
      {showMenu && (
        <div className="absolute right-0 top-0 h-full w-full sm:w-80 md:w-96 bg-card border-l border-border shadow-lg z-20 flex flex-col p-4 md:p-6 gap-6 overflow-y-auto">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">설정</h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowMenu(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Font Size Control */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">
              폰트 크기
            </label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFontSize(Math.max(12, fontSize - 2))}
                className="flex-shrink-0"
              >
                A-
              </Button>
              <span className="flex-1 text-center text-sm text-foreground">{fontSize}px</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFontSize(Math.min(24, fontSize + 2))}
                className="flex-shrink-0"
              >
                A+
              </Button>
            </div>
          </div>

          {/* Line Height Control */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">
              줄 간격
            </label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setLineHeight(Math.max(1.2, lineHeight - 0.2))
                }
                className="flex-shrink-0"
              >
                -
              </Button>
              <span className="flex-1 text-center text-sm text-foreground">
                {lineHeight.toFixed(1)}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setLineHeight(Math.min(2.0, lineHeight + 0.2))
                }
                className="flex-shrink-0"
              >
                +
              </Button>
            </div>
          </div>

          {/* Progress */}
          <div className="space-y-2 pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground">
              진행률: {Math.round(((currentPageIndex + 1) / pages.length) * 100)}%
            </p>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${((currentPageIndex + 1) / pages.length) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
