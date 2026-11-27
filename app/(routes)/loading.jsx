import Container from "@/components/ui/container";
import Skeleton, { GridSkeleton } from "@/components/ui/skeleton";

const Loading = () => (
  <Container className="pt-12" aria-busy="true">
    <Skeleton className="h-16 w-full max-w-2xl" />
    <Skeleton className="mt-8 h-28 w-full max-w-3xl" />
    <div className="mt-12">
      <GridSkeleton />
    </div>
  </Container>
);

export default Loading;
