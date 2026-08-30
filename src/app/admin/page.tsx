import { getEnv } from "@/lib/env";
import { PLATFORM_LABELS, isPlatform } from "@/lib/platforms";
import { SURVEY, optionLabel } from "@/lib/survey";
import { listVideos } from "@/lib/videos";
import { listWaitlist } from "@/lib/waitlist";
import { LogoutButton } from "./logout-button";
import { UploadForm } from "./upload-form";
import { VideoList } from "./video-list";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  const env = getEnv();
  const videos = listVideos().map((video) => ({
    id: video.id,
    title: video.title,
    createdAt: video.createdAt,
    durationSec: video.durationSec,
    sizeBytes: video.sizeBytes,
    url: `${env.appUrl}/v/${video.id}`,
  }));
  const signups = listWaitlist();

  return (
    <main className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-10 px-6 pt-24 pb-12">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Your videos</h1>
        <LogoutButton />
      </header>
      <section>
        <h2 className="mb-4 text-lg font-medium">Upload</h2>
        <UploadForm maxUploadMb={env.maxUploadMb} />
      </section>
      <section>
        <h2 className="mb-4 text-lg font-medium">Library</h2>
        <VideoList videos={videos} />
      </section>
      <section>
        <h2 className="mb-4 text-lg font-medium">Waitlist</h2>
        {signups.length === 0 ? (
          <p className="text-sm text-zinc-500">No signups yet.</p>
        ) : (
          <ul className="divide-y divide-zinc-800 rounded-2xl border border-zinc-800">
            {signups.map((entry) => (
              <li key={entry.id} className="flex flex-col gap-2 px-4 py-3">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{entry.name}</p>
                    <p className="text-sm text-zinc-500">{entry.email}</p>
                  </div>
                  <p className="text-sm text-zinc-400">
                    {isPlatform(entry.platform) ? PLATFORM_LABELS[entry.platform] : entry.platform}
                    {entry.surveyStep >= 5 ? " · complete" : ` · Q${entry.surveyStep}/5`}
                  </p>
                </div>
                {entry.surveyStep > 0 ? (
                  <ul className="space-y-1 text-xs text-zinc-500">
                    {SURVEY.map((question) => {
                      const value = entry[question.field];
                      if (!value) {
                        return null;
                      }
                      const extra = question.otherField ? entry[question.otherField] : null;
                      return (
                        <li key={question.field}>{optionLabel(question, value, extra ?? null)}</li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
