import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./button";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  const safeTotal = Math.max(1, totalPages);
  const safeCurrent = Math.min(Math.max(1, currentPage), safeTotal);
  const pages = Array.from({ length: safeTotal }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-wrap items-center justify-center gap-1.5",
        className,
      )}
    >
      <Button
        variant="outline"
        size="sm"
        aria-label="Previous page"
        disabled={safeCurrent <= 1}
        onClick={() => onPageChange?.(safeCurrent - 1)}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span>Prev</span>
      </Button>

      {pages.map((page) => {
        const isCurrent = page === safeCurrent;
        return (
          <Button
            key={page}
            variant={isCurrent ? "primary" : "outline"}
            size="sm"
            aria-label={`Page ${page}`}
            aria-current={isCurrent ? "page" : undefined}
            className="min-w-11 tabular-nums sm:min-w-9"
            onClick={() => onPageChange?.(page)}
          >
            {page}
          </Button>
        );
      })}

      <Button
        variant="outline"
        size="sm"
        aria-label="Next page"
        disabled={safeCurrent >= safeTotal}
        onClick={() => onPageChange?.(safeCurrent + 1)}
      >
        <span>Next</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </nav>
  );
}
