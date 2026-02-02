import type { SectionHeaderProps } from "./types";

export function SectionHeader({ title }: SectionHeaderProps) {
  return (
    <div className="my-6">
      <div className="flex items-center gap-2">
        <div className="w-1 h-6 bg-green-500 rounded-full"></div>
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      </div>
      <div className="mt-2 h-0.5 w-full bg-gradient-to-r from-green-500 to-transparent"></div>
    </div>
  );
}
