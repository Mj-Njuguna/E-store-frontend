import Container from "@/components/ui/container";
import Skeleton, { GridSkeleton } from "@/components/ui/skeleton";

const Loading = () => (
  <Container className="pt-12">
    <Skeleton className="h-24 w-full max-w-xl" />
    <Skeleton className="mt-4 h-5 w-40" />
    <Skeleton className="mt-10 h-10 w-full max-w-2xl" />
    <div className="mt-10">
      <GridSkeleton />
    </div>
  </Container>
);

export default Loading;
