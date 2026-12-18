// Fast bulk IBAN checksum validator (ISO 13616 mod-97)
// Reads candidate IBANs line by line from stdin, outputs "<CC> VALID|INVALID"
const chunks: Buffer[] = [];
process.stdin.on('data', (c) => chunks.push(c as Buffer));
process.stdin.on('end', () => {
  const text = Buffer.concat(chunks).toString('utf8');
  const lines = text.split('\n');
  const out: string[] = [];
  for (let line of lines) {
    line = line.trim();
    if (!line) continue;
    const cc = line.slice(0, 2).toUpperCase();
    const compact = line.replace(/\s+/g, '').toUpperCase();
    let valid = false;
    if (/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(compact) && compact.length >= 15 && compact.length <= 34) {
      const rearranged = compact.slice(4) + compact.slice(0, 4);
      let rem = 0;
      for (let i = 0; i < rearranged.length; i++) {
        const ch = rearranged.charCodeAt(i);
        if (ch >= 65 && ch <= 90) { // A-Z -> 10-35
          const v = ch - 55;
          rem = (rem * 10 + Math.floor(v / 10)) % 97;
          rem = (rem * 10 + (v % 10)) % 97;
        } else { // digit
          rem = (rem * 10 + (ch - 48)) % 97;
        }
      }
      valid = rem === 1;
    }
    out.push(cc + (valid ? ' VALID' : ' INVALID'));
  }
  process.stdout.write(out.join('\n') + (out.length ? '\n' : ''));
});
