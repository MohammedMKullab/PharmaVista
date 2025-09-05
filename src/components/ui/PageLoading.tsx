
import React from "react";
import { Loader } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const PageLoading: React.FC<{ message?: string }> = ({ 
  message = "Loading data..." 
}) => {
  const { theme } = useTheme();
  
  return (
    <div className="w-full py-12 flex flex-col items-center justify-center animate-fadeIn">
      <div className="relative">
        <div className="h-24 w-24 rounded-full border-4 border-muted animate-[spin_3s_linear_infinite]"></div>
        <div className="h-16 w-16 rounded-full border-4 border-primary absolute top-4 left-4 animate-[spin_2s_linear_infinite_reverse]"></div>
        <Loader className="h-10 w-10 text-primary absolute top-7 left-7 animate-pulse" />
      </div>
      <p className="mt-6 text-lg font-medium text-muted-foreground">{message}</p>
    </div>
  );
};

export default PageLoading;
