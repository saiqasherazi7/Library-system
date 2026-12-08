const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

type ExtractedEntry = {
  title: string;
  author: string;
  borrowerName: string | null;
  borrowerRoll: string | null;
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error:
            "GEMINI_API_KEY is not configured. Add the Gemini API key in the project's secret settings to enable the scanner.",
        }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { imageData } = await req.json();
    if (typeof imageData !== "string" || !imageData.startsWith("data:image/")) {
      return new Response(
        JSON.stringify({ error: "Please provide an image file (JPG, PNG, or WebP)." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(imageData);
    if (!match) {
      return new Response(
        JSON.stringify({ error: "The image could not be read. Try a different file." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    const mimeType = match[1];
    const base64Data = match[2];

    const prompt =
      "You are a library digitization assistant. This image is a book cover or a handwritten library " +
      "register page. Extract every book entry you can find. For each entry return an object with keys " +
      '"title" (book title string), "author" (author string, empty string if unknown), "borrowerName" ' +
      '(student name or null), "borrowerRoll" (roll number or null). A book cover has no borrower info; ' +
      "a register page lists borrowers next to titles. Return ONLY valid JSON, no markdown fences, in " +
      'the shape {"entries": [...]} with title and author always present.';

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: base64Data } },
              ],
            },
          ],
          generationConfig: { temperature: 0.1, responseMimeType: "application/json" },
        }),
      },
    );

    if (!response.ok) {
      const detail = await response.text();
      console.error("Gemini API error:", detail);
      return new Response(
        JSON.stringify({ error: "The AI service could not process this image. Please try again." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const data = await response.json();
    const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return new Response(
        JSON.stringify({ error: "The AI could not read any entries from this image." }),
        { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let parsed: { entries?: unknown };
    try {
      parsed = JSON.parse(text);
    } catch {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return new Response(
          JSON.stringify({ error: "The AI returned an unreadable response. Please try again." }),
          { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      parsed = JSON.parse(jsonMatch[0]);
    }

    if (!parsed || !Array.isArray(parsed.entries)) {
      return new Response(
        JSON.stringify({ error: "The AI could not find any book entries in this image." }),
        { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const entries: ExtractedEntry[] = (parsed.entries as unknown[])
      .map((raw) => raw as Partial<ExtractedEntry>)
      .filter(
        (e): e is ExtractedEntry =>
          typeof e.title === "string" && e.title.trim().length > 0,
      )
      .map((e) => ({
        title: e.title.trim().slice(0, 300),
        author: typeof e.author === "string" && e.author.trim() ? e.author.trim().slice(0, 200) : "Unknown",
        borrowerName:
          typeof e.borrowerName === "string" && e.borrowerName.trim()
            ? e.borrowerName.trim().slice(0, 120)
            : null,
        borrowerRoll:
          typeof e.borrowerRoll === "string" && e.borrowerRoll.trim()
            ? e.borrowerRoll.trim().slice(0, 40)
            : null,
      }))
      .slice(0, 20);

    return new Response(JSON.stringify({ entries }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (_err) {
    return new Response(
      JSON.stringify({ error: "Something went wrong while scanning. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
