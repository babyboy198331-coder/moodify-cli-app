import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import http from "http";
import { insertMood } from "./db/moods.js";
import { getRecommendations } from "./spotify/client.js";
import { MOOD_TAGS } from "./spotify/moodMap.js";
// --- No Express here on purpose: this is the "feel the pain" version. ---
// Every response has to set its own status, headers, and body by hand,
// and every request body has to be collected and parsed by hand.
const PORT = Number(process.env["PORT"]) || 3000;
function sendJson(res, status, body) {
    const payload = JSON.stringify(body);
    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Length": Buffer.byteLength(payload),
    });
    res.end(payload);
}
function sendHtml(res, status, html) {
    res.writeHead(status, {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Length": Buffer.byteLength(html),
    });
    res.end(html);
}
// Manually buffer and parse a JSON request body. No body-parser middleware.
function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let size = 0;
        const MAX_BYTES = 1_000_000; // 1MB guard against unbounded bodies
        req.on("data", (chunk) => {
            size += chunk.length;
            if (size > MAX_BYTES) {
                reject(new Error("Request body too large"));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on("end", () => {
            const raw = Buffer.concat(chunks).toString("utf8");
            if (!raw) {
                resolve({});
                return;
            }
            try {
                resolve(JSON.parse(raw));
            }
            catch {
                reject(new Error("Invalid JSON body"));
            }
        });
        req.on("error", reject);
    });
}
function renderForm() {
    const options = MOOD_TAGS.map((t) => `<option value="${t}">${t}</option>`).join("\n      ");
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Moodify</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 480px; margin: 60px auto; padding: 0 16px; }
    h1 { margin-bottom: 4px; }
    label { display: block; margin-top: 16px; font-weight: 600; }
    select, input, button { width: 100%; padding: 8px; margin-top: 4px; font-size: 1rem; box-sizing: border-box; }
    button { margin-top: 20px; cursor: pointer; }
    #result { margin-top: 24px; white-space: pre-wrap; }
    .track { margin-bottom: 12px; }
    .err { color: #b00020; }
  </style>
</head>
<body>
  <h1>Moodify</h1>
  <p>Log a mood, get a track recommendation. No Express, just http.createServer().</p>

  <form id="mood-form">
    <label for="mood_tag">Mood</label>
    <select id="mood_tag" name="mood_tag">
      ${options}
    </select>

    <label for="score">Score (1-10)</label>
    <input id="score" name="score" type="number" min="1" max="10" value="7" required />

    <label for="note">Note (optional)</label>
    <input id="note" name="note" type="text" placeholder="anything on your mind?" />

    <button type="submit">Log mood and get recommendation</button>
  </form>

  <div id="result"></div>

  <script>
    const form = document.getElementById('mood-form');
    const result = document.getElementById('result');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      result.innerHTML = 'Loading...';

      const body = {
        mood_tag: document.getElementById('mood_tag').value,
        score: Number(document.getElementById('score').value),
        note: document.getElementById('note').value,
      };

      try {
        const res = await fetch('/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        const data = await res.json();

        if (!res.ok) {
          result.innerHTML = '<p class="err">' + (data.error || 'Something went wrong') + '</p>';
          return;
        }

        let html = '<p>Mood #' + data.entry.id + ' logged.</p>';
        html += '<h3>Tracks for "' + data.mood + '":</h3>';
        for (const t of data.tracks) {
          html += '<div class="track"><strong>' + t.name + '</strong><br>' + t.artists + '<br><a href="' + t.url + '" target="_blank">' + t.url + '</a></div>';
        }
        result.innerHTML = html;
      } catch (err) {
        result.innerHTML = '<p class="err">Request failed: ' + err.message + '</p>';
      }
    });
  </script>
</body>
</html>`;
}
const server = http.createServer(async (req, res) => {
    // Manual routing: every method/path combo has to be checked by hand.
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    if (req.method === "GET" && url.pathname === "/") {
        sendHtml(res, 200, renderForm());
        return;
    }
    if (req.method === "POST" && url.pathname === "/recommend") {
        let body;
        try {
            body = await readJsonBody(req);
        }
        catch (err) {
            sendJson(res, 400, { error: err instanceof Error ? err.message : "Invalid request body" });
            return;
        }
        const { mood_tag, score, note = "" } = (body ?? {});
        if (typeof mood_tag !== "string" || !MOOD_TAGS.includes(mood_tag)) {
            sendJson(res, 400, {
                error: `Invalid mood_tag. Must be one of: ${MOOD_TAGS.join(", ")}`,
            });
            return;
        }
        const scoreNum = Number(score);
        if (!Number.isInteger(scoreNum) || scoreNum < 1 || scoreNum > 10) {
            sendJson(res, 400, { error: "score must be an integer between 1 and 10" });
            return;
        }
        if (typeof note !== "string" && typeof note !== "undefined") {
            sendJson(res, 400, { error: "note must be a string" });
            return;
        }
        const entry = insertMood(mood_tag, scoreNum, typeof note === "string" ? note : "");
        try {
            const tracks = await getRecommendations(mood_tag, 10);
            sendJson(res, 201, { entry, mood: mood_tag, tracks });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : "Failed to fetch recommendations";
            sendJson(res, 502, { error: message, entry });
        }
        return;
    }
    // 404 — manual, since there's no router to do it for us.
    sendJson(res, 404, { error: "Not found" });
});
// Manual error handling: an uncaught error in a request handler would
// otherwise just crash the process. Express gives you this for free.
server.on("clientError", (err, socket) => {
    if (!socket.writableEnded) {
        socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
    }
});
server.listen(PORT, () => {
    console.log(`Moodify (vanilla http) running on http://localhost:${PORT}`);
    console.log(`  GET  /            — mood form`);
    console.log(`  POST /recommend   — log mood + get recommendation`);
    console.log(`  moods: ${MOOD_TAGS.join(", ")}`);
});
//# sourceMappingURL=server.js.map