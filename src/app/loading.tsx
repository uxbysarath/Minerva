import ShelfLoader from "@/components/ShelfLoader";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <ShelfLoader label="Opening your shelves" />
    </div>
  );
}
