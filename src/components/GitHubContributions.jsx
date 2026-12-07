import React, { useEffect, useState } from "react";

const colors = {
  NONE: "bg-slate-700",
  FIRST_QUARTILE: "bg-emerald-900",
  SECOND_QUARTILE: "bg-emerald-700",
  THIRD_QUARTILE: "bg-emerald-500",
  FOURTH_QUARTILE: "bg-emerald-300",
};

const GitHubContributions = ({ lang, github }) => {
  const [calendar, setCalendar] = useState(null);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const isId = lang === "id";
  const locale = isId ? "id-ID" : "en-US";

  useEffect(() => {
    const controller = new AbortController();
    fetch("/.netlify/functions/github-contributions", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Request failed");
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data.weeks) || typeof data.totalContributions !== "number") {
          throw new Error("Invalid response");
        }
        setCalendar(data);
        setStatus("success");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt((value) => value + 1);
  };

  return (
    <section aria-labelledby="github-heading" className="mb-10 min-w-0">
      <h3 id="github-heading" className="text-xs font-bold text-slate-500 mb-4 uppercase tracking-widest">
        {isId ? "Kontribusi GitHub" : "GitHub Contributions"}
      </h3>
      <div className="min-w-0 rounded-2xl border border-slate-700/50 bg-slate-800/40 p-4 text-sm">
        {status === "loading" && <p role="status">{isId ? "Memuat kontribusi GitHub..." : "Loading GitHub contributions..."}</p>}
        {status === "error" && (
          <div role="status" className="flex flex-wrap items-center gap-4">
            <p>{isId ? "Kontribusi GitHub belum dapat dimuat." : "GitHub contributions could not be loaded."}</p>
            <button type="button" onClick={retry} className="text-emerald-300 underline underline-offset-4 hover:text-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400">
              {isId ? "Coba lagi" : "Try again"}
            </button>
          </div>
        )}
        {status === "success" && calendar && (
          <>
            <div className="mb-4 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-100">{calendar.totalContributions.toLocaleString(locale)}</span>
              <span className="text-xs text-slate-400">{isId ? "kontribusi · 1 tahun terakhir" : "contributions · last year"}</span>
            </div>
            <div className="mb-2 flex justify-between text-[10px] font-medium text-slate-400" aria-hidden="true">
              {[0, 0.25, 0.5, 0.75, 1].map((position) => {
                const week = calendar.weeks[Math.floor((calendar.weeks.length - 1) * position)];
                return <span key={position}>{new Date(`${week.contributionDays[0].date}T00:00:00Z`).toLocaleDateString(locale, { month: "short", timeZone: "UTC" })}</span>;
              })}
            </div>
            <div role="img" aria-label={isId ? `Grafik kontribusi GitHub: ${calendar.totalContributions} kontribusi dalam setahun terakhir` : `GitHub contribution chart: ${calendar.totalContributions} contributions in the last year`}>
              <div className="grid gap-px" style={{ gridTemplateColumns: `repeat(${calendar.weeks.length}, minmax(0, 1fr))` }} aria-hidden="true">
                {calendar.weeks.map((week) => (
                  <div key={week.contributionDays[0]?.date} className="grid grid-rows-7 gap-px">
                    {week.contributionDays.map((day) => (
                      <span key={day.date} title={`${day.date}: ${day.contributionCount}`} style={{ gridRowStart: new Date(`${day.date}T00:00:00Z`).getUTCDay() + 1 }} className={`block aspect-square rounded-[1px] ${colors[day.contributionLevel] || colors.NONE}`} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs text-slate-400">
              <a href={`https://${github}`} target="_blank" rel="noreferrer" className="font-medium text-emerald-300 hover:text-emerald-200 underline underline-offset-4">
                {isId ? "Lihat profil GitHub" : "View GitHub profile"}
              </a>
              <div className="flex items-center gap-1.5" aria-label={isId ? "Warna menunjukkan jumlah kontribusi dari sedikit ke banyak" : "Colors show contribution levels from fewer to more"}>
                <span>{isId ? "Sedikit" : "Less"}</span>
                {Object.values(colors).map((color) => <span key={color} aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${color}`} />)}
                <span>{isId ? "Banyak" : "More"}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default GitHubContributions;
