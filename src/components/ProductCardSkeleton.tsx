import { Card, CardContent } from './ui/card';
import { Skeleton } from './ui/skeleton';
import { cn } from '../lib/utils';

interface ProductCardSkeletonProps {
  className?: string;
}

export function ProductCardSkeleton({ className }: ProductCardSkeletonProps) {
  return (
    <Card className={cn("card-product animate-pulse-soft", className)}>
      <CardContent className="p-0">
        {/* Image Skeleton */}
        <div className="aspect-square p-4">
          <Skeleton className="h-full w-full rounded-lg" />
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Rating Skeleton */}
          <div className="flex items-center space-x-1">
            <div className="flex space-x-1">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-3 w-3 rounded-full" />
              ))}
            </div>
            <Skeleton className="h-3 w-8 rounded" />
          </div>

          {/* Title Skeleton */}
          <div className="space-y-2">
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-3/4 rounded" />
          </div>

          {/* Price and Button Skeleton */}
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-20 rounded" />
            <Skeleton className="h-8 w-16 rounded-lg" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}