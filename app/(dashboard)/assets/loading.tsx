import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>

      <div className="bg-card border rounded-lg p-6 space-y-6">
        <div className="flex gap-4">
           <Skeleton className="h-10 w-64" />
           <Skeleton className="h-10 w-32" />
           <Skeleton className="h-10 w-40" />
        </div>
        <div className="space-y-2">
           <Skeleton className="h-10 w-full" /> 
           <Skeleton className="h-12 w-full" /> 
           <Skeleton className="h-12 w-full" /> 
           <Skeleton className="h-12 w-full" /> 
           <Skeleton className="h-12 w-full" /> 
        </div>
      </div>
    </div>
  );
}
