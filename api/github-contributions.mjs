const query = `query {
  user(login: "davadwis") {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}`;

export default { async fetch(request) {
  if (request.method !== "GET") {
    return new Response(null, { status: 405, headers: { Allow: "GET" } });
  }

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    return Response.json({ error: "Contributions are unavailable" }, { status: 503 });
  }

  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "dava-portfolio",
      },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("GitHub request failed");

    const result = await response.json();
    const calendar = result.data?.user?.contributionsCollection?.contributionCalendar;
    if (result.errors || !calendar) throw new Error("GitHub data unavailable");

    return Response.json(calendar, {
      headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" },
    });
  } catch {
    return Response.json({ error: "Contributions are unavailable" }, { status: 502 });
  }
} };
