export type Apod = {
  title: string;
  explanation: string;
  url: string;
  mediaType: string;
};

/** NASA's picture of the day, or null if NASA's API is unavailable. */
export async function getApod(): Promise<Apod | null> {
  const key = process.env.NASA_API_KEY || "DEMO_KEY";

  try {
    const response = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=${encodeURIComponent(key)}`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(10_000) }
    );

    if (!response.ok) {
      console.error("NASA APOD request failed:", response.status);
      return null;
    }

    const data = await response.json();
    return {
      title: data.title,
      explanation: data.explanation,
      url: data.url,
      mediaType: data.media_type,
    };
  } catch (error) {
    console.error("NASA APOD request failed:", error);
    return null;
  }
}
