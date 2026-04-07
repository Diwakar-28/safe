import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface AppHeaderProps {
  title: string;
  showBack?: boolean;
}

const AppHeader = ({ title, showBack = true }: AppHeaderProps) => {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-50 flex items-center gap-3 px-4 py-4 gradient-primary">
      {showBack && (
        <button onClick={() => navigate(-1)} className="rounded-full p-2 hover:bg-primary/20 transition-colors">
          <ArrowLeft className="h-5 w-5 text-primary-foreground" />
        </button>
      )}
      <h1 className="text-lg font-bold text-primary-foreground">{title}</h1>
    </header>
  );
};

export default AppHeader;
