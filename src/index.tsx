import { Hono } from "hono";
import { csrf } from "hono/csrf";

import { getSupabase, supabaseMiddleware } from "./middleware/auth.middleware";

const app = new Hono();
app.use("*", csrf());
app.use("*", supabaseMiddleware());

app.post("/new", async (c) => {
  const supabase = getSupabase(c);
  const body = await c.req.json<{ phrases?: unknown }>();
  const phrases = body.phrases;

  if (
    !Array.isArray(phrases) ||
    phrases.length === 0 ||
    phrases.some((p) => typeof p !== "string" || p.trim() === "")
  ) {
    return c.json(
      {
        error:
          'Body must be { "phrases": ["one", "two"] } with non-empty strings',
      },
      400,
    );
  }

  const response = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      input: phrases,
      model: "text-embedding-ada-002",
    }),
  });

  const responseData = await response.json();
  if (!response.ok) {
    return c.json(
      { error: responseData.error?.message ?? "OpenAI request failed" },
      502,
    );
  }

  const rows = [...responseData.data]
    .sort((a: { index: number }, b: { index: number }) => a.index - b.index)
    .map((item: { embedding: number[] }, i: number) => ({
      phrase: phrases[i],
      embedding: item.embedding,
    }));

  const { error } = await supabase.from("documents").insert(rows);
  if (error) {
    console.error(error);
    return c.json({ error: error.message }, 500);
  }

  return c.json({ ok: true, inserted: rows.length, phrases });
});

app.get("/search", async (c) => {
  const supabase = getSupabase(c);

  const query = c.req.query("query")?.trim();
  const threshold = Number(c.req.query("threshold") ?? 0.78);
  const count = Number(c.req.query("count") ?? 10);

  if (!query) {
    return c.json({ error: "Missing query string param: query" }, 400);
  }
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
    return c.json({ error: "threshold must be a number between 0 and 1" }, 400);
  }
  if (!Number.isInteger(count) || count < 1 || count > 50) {
    return c.json({ error: "count must be an integer from 1 to 50" }, 400);
  }

  const input = query.replace(/\n/g, " ");

  const response = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      input,
      model: "text-embedding-ada-002",
    }),
  });

  const responseData = await response.json();
  if (!response.ok) {
    return c.json(
      { error: responseData.error?.message ?? "OpenAI request failed" },
      502,
    );
  }

  const embedding = responseData.data[0].embedding;

  // console.log("search query's embedding:", embedding)

  const { data: documents, error } = await supabase.rpc("match_documents", {
    query_embedding: embedding,
    match_threshold: threshold,
    match_count: count,
  });

  if (error) {
    console.error(error);
    return c.json({ error: error.message }, 500);
  }

  return c.json(documents);
});

app.get("/documents", async (c) => {
  const supabase = getSupabase(c);
  const { data, error } = await supabase.from("documents").select("*");

  if (error) {
    console.error(error);
    return c.json({ error: error.message }, 500);
  }

  console.log(data);

  return c.json(data);
});

const routes = app.get("/api/user", async (c) => {
  const supabase = getSupabase(c);
  const { data, error } = await supabase.auth.getClaims();

  if (error) console.log("error", error);

  if (!data?.claims) {
    return c.json({
      message: "You are not logged in.",
    });
  }

  return c.json({
    message: "You are logged in!",
    userId: data.claims.sub,
  });
});

app.post("/signout", async (c) => {
  const supabase = getSupabase(c);
  await supabase.auth.signOut();
  console.log("Signed out server-side!");
  return c.redirect("/", 303);
});

export type AppType = typeof routes;

app.get("/", (c) => {
  return c.html(
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <link
          rel="stylesheet"
          href="https://cdn.simplecss.org/simple.min.css"
        />
        {import.meta.env.PROD ? (
          <script type="module" src="/static/client.js" />
        ) : (
          <script type="module" src="/src/client.tsx" />
        )}
      </head>
      <body>
        <div id="root" />
      </body>
    </html>,
  );
});

export default app;
