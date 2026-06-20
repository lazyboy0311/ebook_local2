/**
 * Library Page
 * Displays list of recognized works with cover images
 * Allows user to select a work to read
 */

import { useEffect } from 'react';
import { useLibrary } from '@/contexts/LibraryContext';
import { Button } from '@/components/ui/button';
import { Loader2, FolderOpen, AlertCircle } from 'lucide-react';
import { useLocation } from 'wouter';

export default function Library() {
  const {
    works,
    isLoading,
    error,
    selectFolderAndLoadWorks,
    selectWork,
  } = useLibrary();
  const [, setLocation] = useLocation();

  const handleSelectWork = (workId: string) => {
    selectWork(workId);
    setLocation('/reader');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-sm shadow-sm">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310519663672381768/FdnTNo4aS7z3LYcJZezm5N/ebook-logo-ZHwyG53KAEqkgXT5ppnoPY.webp"
              alt="E-Book Viewer"
              className="h-8 w-8"
            />
            <h1 className="text-xl font-bold text-foreground">E-Book Viewer</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8 md:py-12">
        {/* Empty State - No Works */}
        {works.length === 0 && !isLoading && !error && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="mb-6 rounded-lg bg-muted p-8">
              <FolderOpen className="h-16 w-16 text-muted-foreground" />
            </div>
            <h2 className="mb-2 text-2xl font-bold text-foreground">
              작품을 찾지 못했습니다
            </h2>
            <p className="mb-8 text-center text-muted-foreground">
              폴더를 선택하여 [소설] 형식의 작품을 인식하세요.
            </p>
            <Button
              onClick={selectFolderAndLoadWorks}
              disabled={isLoading}
              className="gap-2"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  로딩 중...
                </>
              ) : (
                <>
                  <FolderOpen className="h-4 w-4" />
                  폴더 선택
                </>
              )}
            </Button>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mb-6 flex items-start gap-4 rounded-lg border border-destructive/50 bg-destructive/10 p-4">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-destructive">오류 발생</h3>
              <p className="text-sm text-destructive/80">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">작품을 인식 중입니다...</p>
          </div>
        )}

        {/* Works Grid */}
        {works.length > 0 && (
          <>
            <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold text-foreground">내 작품</h2>
                <p className="mt-2 text-muted-foreground">
                  총 {works.length}개의 작품을 찾았습니다.
                </p>
              </div>
              <Button
                onClick={selectFolderAndLoadWorks}
                variant="outline"
                className="gap-2 w-full md:w-auto"
              >
                <FolderOpen className="h-4 w-4" />
                다른 폴더 선택
              </Button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {works.map((work) => (
                <button
                  key={work.id}
                  onClick={() => handleSelectWork(work.id)}
                  className="group flex flex-col gap-3 rounded-lg transition-all duration-200 hover:scale-105 active:scale-97 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  {/* Cover Image */}
                  <div className="relative overflow-hidden rounded-lg bg-muted shadow-md transition-all duration-200 group-hover:shadow-xl">
                    {work.coverImage ? (
                      <img
                        src={work.coverImage}
                        alt={work.name}
                        className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="aspect-[3/4] w-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
                        <span className="text-center text-sm text-muted-foreground px-2">
                          표지 없음
                        </span>
                      </div>
                    )}
                    {/* Overlay on Hover */}
                    <div className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/30 flex items-center justify-center">
                      <span className="text-white text-sm font-semibold opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        읽기
                      </span>
                    </div>
                  </div>

                  {/* Work Info */}
                  <div className="flex flex-col gap-1">
                    <h3 className="font-semibold text-foreground line-clamp-2 text-left group-hover:text-primary transition-colors duration-200">
                      {work.name}
                    </h3>
                    <p className="text-xs text-muted-foreground text-left">
                      {work.totalPages}페이지
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
