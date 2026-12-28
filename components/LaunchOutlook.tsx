import StatusBadge from "@/components/StatusBadge";
import type { LaunchDetails } from "@/lib/launches";

export default function LaunchOutlook({ launch }: { launch: LaunchDetails }) {
  const { agencyRecord, weatherProbability, weatherConcerns, webcasts } = launch;

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">Launch Outlook</h2>

      <div className="mt-4">
        <StatusBadge status={launch.status} />
      </div>

      <dl className="mt-6 space-y-5">
        <div>
          <dt className="text-sm text-slate-400">Favorable weather</dt>
          <dd className="mt-1 text-3xl font-bold">
            {weatherProbability === null ? (
              <span className="text-base font-normal text-slate-300">
                No forecast published yet
              </span>
            ) : (
              `${weatherProbability}%`
            )}
          </dd>
          {weatherConcerns && (
            <dd className="mt-1 text-sm text-slate-300">
              Concerns: {weatherConcerns}
            </dd>
          )}
        </div>

        <div>
          <dt className="text-sm text-slate-400">{launch.agency} record</dt>
          <dd className="mt-1 text-3xl font-bold">
            {agencyRecord ? (
              <>
                {((agencyRecord.successes / agencyRecord.total) * 100).toFixed(1)}%
                <span className="ml-2 text-base font-normal text-slate-300">
                  {agencyRecord.successes} of {agencyRecord.total} launches
                  successful
                </span>
              </>
            ) : (
              <span className="text-base font-normal text-slate-300">
                Not available
              </span>
            )}
          </dd>
        </div>

        <div>
          <dt className="text-sm text-slate-400">Webcast</dt>
          {webcasts.length === 0 ? (
            <dd className="mt-1 text-slate-300">No webcast listed yet</dd>
          ) : (
            webcasts.slice(0, 3).map((webcast) => (
              <dd key={webcast.url} className="mt-1">
                <a
                  href={webcast.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-300 hover:underline"
                >
                  {webcast.title}
                </a>
              </dd>
            ))
          )}
        </div>
      </dl>
    </div>
  );
}
