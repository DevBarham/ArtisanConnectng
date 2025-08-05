import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingScreenProps {
  className?: string;
  message?: string;
}

export const LoadingScreen = ({ className, message = "Loading..." }: LoadingScreenProps) => {
  return (
    <div className={cn(
      "min-h-screen bg-background flex flex-col items-center justify-center",
      className
    )}>
      <div className="flex flex-col items-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">{message}</p>
      </div>
    </div>
  );
};

export const LoadingSpinner = ({ className }: { className?: string }) => {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  );
};