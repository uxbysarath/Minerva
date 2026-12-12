import ShelfLoader from "@/components/ShelfLoader";

export default function Loading() {
  return (
    <>
      <div className="h-[72px] bg-ink sm:h-24" aria-hidden />
      <div className="loader-delay mx-auto max-w-6xl px-5 pt-12">
        <ShelfLoader label="Opening your shelves" />
      </div>
    </>
  );
}
