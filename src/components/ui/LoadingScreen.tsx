
import React from "react";
import { Loader } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

interface LoadingScreenProps {
  message?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  message = "Loading..." 
}) => {
  const { theme } = useTheme();
  
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="flex flex-col items-center space-y-6">
        <div className="relative">
          <div className="h-32 w-32 rounded-full border-4 border-muted animate-[spin_3s_linear_infinite]"></div>
          <div className="h-20 w-20 rounded-full border-4 border-primary absolute top-6 left-6 animate-[spin_2s_linear_infinite_reverse]"></div>
          <div className="h-10 w-10 rounded-full border-2 border-secondary absolute top-11 left-11 animate-pulse "></div>
          <Loader className=" h-6 w-6 text-primary absolute top-[52.5px] left-[52.5px] animate-pulse" />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-semibold">{message}</h1>
          <p className="text-muted-foreground mt-2">Please wait while we load your data...</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
