import Container from "@/components/ui/container";
import Skeleton from "@/components/ui/skeleton";

const Loading = () => (
  <Container className="pt-6">
    <Skeleton className="h-4 w-56" />
    <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <Skeleton className="aspect-square" />
      <div>
        <Skeleton className="h-4 w-20" />
        <Skeleton className="mt-3 h-12 w-3/4" />
        <Skeleton className="mt-4 h-9 w-40" />
        <Skeleton className="mt-8 h-24 w-full" />
        <Skeleton className="mt-8 h-14 w-full" />
      </div>
    </div>
  </Container>
);

export default Loading;
