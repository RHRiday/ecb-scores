import { Capacitor, registerPlugin } from "@capacitor/core";
import { saveAs } from "file-saver";

const Downloads = registerPlugin("Downloads");

const W = 1600;
const PAD = 40;
const COL_W = (W - PAD * 3) / 2;
const ROW_H = 38;
const FONT = "system-ui, Arial, sans-serif";

function drawTeam(ctx, x, y, t) {
  const right = x + COL_W;
  const startY = y;
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#198754";
  ctx.fillRect(x, y, COL_W, 70);
  ctx.fillStyle = "#fff";
  ctx.font = `bold 34px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillText(t.name, x + 16, y + 35);
  ctx.textAlign = "right";
  ctx.fillText(`${t.total}/${t.wickets}  (${t.overs} ov)`, right - 16, y + 35);
  y += 70;

  const header = (cols) => {
    ctx.fillStyle = "#e9ecef";
    ctx.fillRect(x, y, COL_W, ROW_H);
    ctx.fillStyle = "#212529";
    ctx.font = `bold 22px ${FONT}`;
    cols.forEach((c) => {
      ctx.textAlign = c.align;
      ctx.fillText(c.label, c.x, y + ROW_H / 2);
    });
    y += ROW_H;
  };
  const row = (cols, values, shade) => {
    if (shade) {
      ctx.fillStyle = "#f8f9fa";
      ctx.fillRect(x, y, COL_W, ROW_H);
    }
    ctx.fillStyle = "#212529";
    ctx.font = `22px ${FONT}`;
    cols.forEach((c, i) => {
      ctx.textAlign = c.align;
      ctx.fillText(String(values[i]), c.x, y + ROW_H / 2, c.max);
    });
    y += ROW_H;
  };

  const batCols = [
    { label: "Batsman", x: x + 16, align: "left", max: COL_W - 360 },
    { label: "R", x: right - 230, align: "right" },
    { label: "B", x: right - 140, align: "right" },
    { label: "S/R", x: right - 16, align: "right" },
  ];
  header(batCols);
  t.batters.forEach((b, i) =>
    row(batCols, [b.label, b.run, b.balls, b.sr], i % 2)
  );
  if (!t.batters.length) row(batCols, ["-", "", "", ""], false);

  y += 6;
  ctx.fillStyle = "#212529";
  ctx.font = `22px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillText(`Extras: ${t.extras}`, x + 16, y + ROW_H / 2);
  ctx.textAlign = "right";
  ctx.fillText(`Run rate: ${t.runRate}`, right - 16, y + ROW_H / 2);
  y += ROW_H + 6;

  const bowlCols = [
    { label: "Bowler", x: x + 16, align: "left", max: COL_W - 430 },
    { label: "O", x: right - 290, align: "right" },
    { label: "R", x: right - 210, align: "right" },
    { label: "W", x: right - 130, align: "right" },
    { label: "Econ", x: right - 16, align: "right" },
  ];
  header(bowlCols);
  t.bowlers.forEach((b, i) =>
    row(bowlCols, [b.name, b.overs, b.run, b.wickets, b.econ], i % 2)
  );
  if (!t.bowlers.length) row(bowlCols, ["-", "", "", "", ""], false);

  ctx.strokeStyle = "#ced4da";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, startY, COL_W, y - startY);
  return y;
}

function teamHeight(t) {
  return (
    70 + ROW_H * (1 + Math.max(t.batters.length, 1)) + 6 + ROW_H + 6 +
    ROW_H * (1 + Math.max(t.bowlers.length, 1))
  );
}

// data: { title, result, teams: [team, team] }
export function renderScorecardCanvas(data) {
  const HEAD = 170;
  const height =
    HEAD + Math.max(...data.teams.map(teamHeight)) + PAD * 2 + 40;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, height);
  ctx.fillStyle = "#212529";
  ctx.fillRect(0, 0, W, HEAD);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.font = `bold 52px ${FONT}`;
  ctx.fillText(
    `${data.teams[0].name}  vs  ${data.teams[1].name}`,
    W / 2,
    65,
    W - 80
  );
  ctx.fillStyle = "#ffc107";
  ctx.font = `bold 36px ${FONT}`;
  ctx.fillText(data.result, W / 2, 125, W - 80);

  data.teams.forEach((t, i) => {
    drawTeam(ctx, PAD + i * (COL_W + PAD), HEAD + PAD, t);
  });

  ctx.fillStyle = "#6c757d";
  ctx.font = `20px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText("Scored with Elakar Cricket", W / 2, height - 30);
  return canvas;
}

export async function exportScorecardImage(data) {
  const canvas = renderScorecardCanvas(data);
  const filename = `scorecard-${Date.now()}.png`;
  if (Capacitor.isNativePlatform()) {
    const base64 = canvas.toDataURL("image/png").split(",")[1];
    await Downloads.saveImage({ filename, data: base64 });
    return "Saved to Downloads: " + filename;
  }
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  saveAs(blob, filename);
  return "Downloaded " + filename;
}
