const escapePdfText = (value) =>
  String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

/**
 * Builds a tiny, valid single-page PDF in memory so the demo never depends on
 * binary fixtures being present in the repository.
 */
function buildSamplePdf(title, lines = []) {
  const commands = [`BT /F1 20 Tf 72 760 Td (${escapePdfText(title)}) Tj ET`];
  let y = 720;

  for (const line of lines) {
    commands.push(
      `BT /F1 11 Tf 72 ${y} Td (${escapePdfText(line)}) Tj ET`
    );
    y -= 20;
    if (y < 60) break;
  }

  const stream = `${commands.join('\n')}\n`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];

  const chunks = [];
  const offsets = [0];
  let cursor = 0;

  const push = (text) => {
    const buffer = Buffer.from(text, 'latin1');
    chunks.push(buffer);
    cursor += buffer.length;
  };

  push('%PDF-1.4\n');

  objects.forEach((object, index) => {
    offsets.push(cursor);
    push(`${index + 1} 0 obj\n${object}\nendobj\n`);
  });

  const xrefOffset = cursor;
  push(`xref\n0 ${objects.length + 1}\n`);
  push('0000000000 65535 f \n');
  for (let index = 1; index < offsets.length; index += 1) {
    push(`${String(offsets[index]).padStart(10, '0')} 00000 n \n`);
  }
  push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  return Buffer.concat(chunks);
}

module.exports = { buildSamplePdf };
