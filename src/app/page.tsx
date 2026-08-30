import Image from "next/image";
import { DownloadWaitlist } from "@/components/download-waitlist";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main className="grid h-dvh max-h-dvh grid-cols-2 overflow-hidden bg-zinc-950">
      <div className="relative min-h-0">
        <Image
          src="/landing-llama.jpg"
          alt="Llama in sunglasses at the helm"
          fill
          priority
          sizes="50vw"
          className="object-cover object-[center_20%]"
        />
      </div>
      <section className="flex min-h-0 flex-col justify-center gap-6 px-8 py-10 sm:px-14">
        <h1 className="max-w-md text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Instant Demo Recording & Share
        </h1>
        <p className="max-w-md text-lg leading-relaxed text-zinc-400">
          App that lets you record your screen and camera then instantly share a link with anyone.
        </p>
        <DownloadWaitlist />
      </section>
    </main>
  );
}
