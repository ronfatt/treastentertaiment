import { GridSkeleton, HeroSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div className="space-y-6">
      <HeroSkeleton />
      <GridSkeleton />
    </div>
  );
}
