import { Loader2 } from "lucide-react";

interface FooterLoadingListProps {
  loading: boolean;
}

export default function FooterLoadingList({ loading }: FooterLoadingListProps) {
  if (!loading) return null;

  return (
    <div className="flex justify-center items-center py-4">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  );
}
