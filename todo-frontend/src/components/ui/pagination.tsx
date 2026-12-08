'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
}

function getVisiblePages(
  currentPage: number,
  totalPages: number
): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];

  if (currentPage > 3) {
    pages.push('ellipsis');
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push('ellipsis');
  }

  pages.push(totalPages);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  totalCount,
  pageSize,
  itemLabel = 'items',
  onPageChange,
}: PaginationProps) {
  if (totalCount === 0) return null;

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalCount);
  const visiblePages = getVisiblePages(page, totalPages);

  const handleSelectPage = (targetPage: number) => {
    if (targetPage === page || targetPage < 1 || targetPage > totalPages) {
      return;
    }
    onPageChange(targetPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white px-4 py-3 rounded-2xl border border-slate-200/80 text-xs text-slate-600 shadow-soft">
      <div className="text-center sm:text-left">
        Showing{' '}
        <span className="font-semibold text-slate-900">
          {startItem}–{endItem}
        </span>{' '}
        of <span className="font-semibold text-slate-900">{totalCount}</span>{' '}
        {itemLabel}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => handleSelectPage(page - 1)}
          disabled={page <= 1}
          className="h-8 px-2.5 text-xs"
        >
          <ChevronLeft className="w-3.5 h-3.5 sm:mr-1" />
          <span className="hidden sm:inline">Prev</span>
        </Button>

        {visiblePages.map((item, idx) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-slate-400 select-none"
            >
              …
            </span>
          ) : (
            <Button
              key={item}
              type="button"
              variant={item === page ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleSelectPage(item)}
              aria-current={item === page ? 'page' : undefined}
              className={`h-8 min-w-[32px] px-2 text-xs ${
                item === page
                  ? 'text-white border-transparent'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item}
            </Button>
          )
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => handleSelectPage(page + 1)}
          disabled={page >= totalPages}
          className="h-8 px-2.5 text-xs"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-3.5 h-3.5 sm:ml-1" />
        </Button>
      </div>
    </div>
  );
}
