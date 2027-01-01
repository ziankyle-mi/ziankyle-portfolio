/**
 * Generates a downloadable 1200x1500 PNG result card matching Concept C's
 * electric cobalt, acid yellow, and archival warm-paper print identity.
 */

export async function downloadResultCard({
  results,
  deck,
  score,
  total,
  demoMode,
  confidenceStats,
  bestScore,
}) {
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch {}
  }

  const W = 1200;
  const H = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Electric cobalt ground
  ctx.fillStyle = '#233BE8';
  ctx.fillRect(0, 0, W, H);

  // Giant italic "Real?" behind the proof card
  ctx.save();
  ctx.fillStyle = '#EFFF53';
  ctx.font = 'italic 700 320px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Real?', W / 2 - 12, 315);
  ctx.restore();

  // Top-left tilted wordmark: "slop on it."
  ctx.save();
  ctx.translate(92, 110);
  ctx.rotate((-6 * Math.PI) / 180);
  ctx.font = '800 58px "Inter", Arial, sans-serif';
  ctx.fillStyle = '#FFFDF2';
  ctx.textBaseline = 'alphabetic';
  const baseText = 'slop on it';
  ctx.fillText(baseText, 0, 0);
  const wText = ctx.measureText(baseText).width;
  ctx.fillStyle = '#EFFF53';
  ctx.fillText('.', wText - 2, 0);
  ctx.restore();

  // Top-right monospace metadata
  ctx.save();
  ctx.fillStyle = '#FFFDF2';
  ctx.font = '500 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  const dateStr = new Date().toISOString().slice(0, 10);
  ctx.fillText(demoMode ? `DEMO / UNSCORED · ${dateStr}` : `SCORECARD · ${dateStr}`, W - 76, 104);
  ctx.restore();

  // Stacked paper card beneath (rotated +5deg)
  const cardX = 135;
  const cardY = 340;
  const cardW = 930;
  const cardH = 880;
  const cx = cardX + cardW / 2;
  const cy = cardY + cardH / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((5.5 * Math.PI) / 180);
  ctx.shadowColor = 'rgba(0, 0, 20, 0.22)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#E7E6DA';
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
  ctx.restore();

  // Main warm-white archival proof card (rotated -2.5deg)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-2.5 * Math.PI) / 180);
  ctx.shadowColor = 'rgba(0, 0, 20, 0.28)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFDF2';
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
  ctx.shadowColor = 'transparent';

  // Inner ink coordinate space: top-left at (-cardW/2, -cardH/2)
  const left = -cardW / 2 + 64;
  const right = cardW / 2 - 64;
  const innerW = right - left;
  let y = -cardH / 2 + 86;

  // Header line inside card
  ctx.fillStyle = '#57554B';
  ctx.font = '600 21px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(demoMode ? 'UNSCORED DEMO RUN' : deck.toUpperCase(), left, y);
  ctx.textAlign = 'right';
  ctx.fillText(`${total} ROUNDS`, right, y);

  // Hairline rule
  y += 22;
  ctx.fillStyle = '#D7D4C5';
  ctx.fillRect(left, y, innerW, 2);

  // Big Score
  y += 205;
  ctx.textAlign = 'left';
  if (demoMode) {
    const slopCount = results.filter(r => r.guess === 'ai').length;
    ctx.fillStyle = '#171714';
    ctx.font = '800 92px "Inter", Arial, sans-serif';
    ctx.fillText(`${slopCount} Slop · ${total - slopCount} Legit`, left, y - 34);
    ctx.fillStyle = '#57554B';
    ctx.font = '500 26px "Inter", Arial, sans-serif';
    ctx.fillText('Demo samples have no verified provenance. Scoring is off.', left, y + 26);
  } else {
    ctx.fillStyle = '#171714';
    ctx.font = '800 210px "Inter", Arial, sans-serif';
    const scoreStr = String(score);
    ctx.fillText(scoreStr, left - 8, y);
    const sw = ctx.measureText(scoreStr).width;
    ctx.fillStyle = '#233BE8';
    ctx.font = 'italic 700 104px Georgia, "Times New Roman", serif';
    ctx.fillText(`/ ${total}`, left + sw + 14, y - 10);

    // Verdict stamp on the right
    const pct = Math.round((score / total) * 100);
    const stampLabel =
      score === total ? 'SHARP EYE' :
      score >= 8 ? 'SHARP' :
      score >= 6 ? 'SOLID' :
      score >= 4 ? 'CLOSE CALL' : 'SLOPPED';

    ctx.save();
    ctx.translate(right - 135, y - 84);
    ctx.rotate((7 * Math.PI) / 180);
    ctx.strokeStyle = score >= 6 ? '#233BE8' : '#C82828';
    ctx.lineWidth = 5;
    ctx.strokeRect(-125, -40, 250, 74);
    ctx.fillStyle = score >= 6 ? '#233BE8' : '#C82828';
    ctx.font = '800 32px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stampLabel, 0, -2, 222);
    ctx.restore();

    // Accuracy + optional confidence line
    y += 58;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#171714';
    ctx.font = '600 28px "Inter", Arial, sans-serif';
    let summary = `${pct}% accuracy`;
    if (confidenceStats && confidenceStats.count > 0) {
      summary += `  ·  ${confidenceStats.avgConfidence}% avg confidence (${confidenceStats.calibrationLabel})`;
    } else if (typeof bestScore === 'number') {
      summary += `  ·  Personal best ${bestScore}/${total}`;
    }
    ctx.fillText(summary, left, y, innerW);
  }

  // Contact-strip grid (2 rows x 5 columns)
  y += 62;
  ctx.fillStyle = '#D7D4C5';
  ctx.fillRect(left, y, innerW, 2);
  y += 38;

  const cols = 5;
  const gap = 18;
  const cellW = (innerW - gap * (cols - 1)) / cols;
  const cellH = 148;

  results.slice(0, 10).forEach((r, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = left + col * (cellW + gap);
    const cyCell = y + row * (cellH + gap);

    const isHit = !demoMode && r.correct;
    ctx.fillStyle = demoMode ? '#EFECE0' : isHit ? '#233BE8' : '#F3ECE6';
    ctx.fillRect(x, cyCell, cellW, cellH);

    if (!demoMode && !isHit) {
      ctx.strokeStyle = '#C82828';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1.5, cyCell + 1.5, cellW - 3, cellH - 3);
    }

    // Round index
    ctx.fillStyle = isHit ? '#EFFF53' : '#57554B';
    ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1).padStart(2, '0'), x + 14, cyCell + 28);

    ctx.textAlign = 'right';
    ctx.fillText(r.item.type.toUpperCase(), x + cellW - 14, cyCell + 28);

    // Big symbol
    ctx.textAlign = 'center';
    ctx.font = '800 52px "Inter", Arial, sans-serif';
    if (demoMode) {
      ctx.fillStyle = '#171714';
      ctx.fillText(r.guess === 'ai' ? 'AI' : 'OK', x + cellW / 2, cyCell + 90);
    } else {
      ctx.fillStyle = isHit ? '#FFFDF2' : '#C82828';
      ctx.fillText(isHit ? '✓' : '×', x + cellW / 2, cyCell + 92);
    }

    // Bottom actual label
    ctx.font = '600 16px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = isHit ? '#EFFF53' : '#57554B';
    const foot = demoMode
      ? (r.guess === 'ai' ? 'SLOP' : 'LEGIT')
      : (r.item.label === 'ai' ? 'AI' : 'HUMAN');
    ctx.fillText(foot, x + cellW / 2, cyCell + cellH - 16);
  });

  ctx.restore();

  // Bottom cobalt footer line
  ctx.fillStyle = '#FFFDF2';
  ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SLOP ON IT. — AI VS HUMAN MEDIA TEST', 76, H - 72);
  ctx.fillStyle = '#EFFF53';
  ctx.textAlign = 'right';
  ctx.fillText('CAN YOU SPOT THE SLOP?', W - 76, H - 72);

  // Trigger PNG download with clean URL teardown
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = demoMode ? 'slop-on-it-demo.png' : `slop-on-it-${score}-of-${total}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
