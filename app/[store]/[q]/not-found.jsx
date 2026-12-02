import NoResults from "@/components/ui/no-results";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <NoResults
      title="This page isn't here."
      body="It may have sold, or the link is wrong. Everything still for sale is on the home page."
      actionLabel="See what's for sale"
    />
  );
}
