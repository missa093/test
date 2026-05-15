const ANSWER_KEY = {
  q1: "2",
  q2: "1",
  q3: "3",
  q4: "0",
  q5: "2",
  q6: "1",
  q7: "3",
  q8: "2",
  q9: "1",
  q10: "3",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function scoreAnswers(answers = {}) {
  return Object.entries(ANSWER_KEY).reduce((score, [id, correctAnswer]) => {
    return score + (answers[id] === correctAnswer ? 1 : 0);
  }, 0);
}

async function sendToGoogleSheet(row) {
  const env = globalThis.Netlify?.env;
  const scriptUrl = env?.get("GOOGLE_SCRIPT_URL") || process.env.GOOGLE_SCRIPT_URL;
  const secret = env?.get("RESULTS_SECRET") || process.env.RESULTS_SECRET;

  if (!scriptUrl) {
    console.warn("GOOGLE_SCRIPT_URL is not configured. Result was scored but not forwarded.");
    return { forwarded: false };
  }

  const response = await fetch(scriptUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...row, secret }),
  });

  if (!response.ok) {
    throw new Error(`Google Apps Script responded with ${response.status}`);
  }

  return { forwarded: true };
}

export default async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  let payload;
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const answers = payload.answers || {};
  const score = scoreAnswers(answers);
  const total = Object.keys(ANSWER_KEY).length;

  const row = {
    submittedAt: new Date().toISOString(),
    className: String(payload.className || ""),
    studentName: String(payload.studentName || ""),
    score,
    total,
    startedAt: String(payload.startedAt || ""),
    finishedAt: String(payload.finishedAt || ""),
    durationSeconds: Number(payload.durationSeconds || 0),
    finishReason: String(payload.finishReason || "manual"),
    answeredCount: Object.values(answers).filter(Boolean).length,
    userAgent: String(payload.userAgent || ""),
  };

  await sendToGoogleSheet(row);

  return json({ score, total });
};

export const config = {
  path: "/api/results",
};
