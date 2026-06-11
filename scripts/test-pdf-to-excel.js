const fs = require('fs');
const path = require('path');

(async () => {
  try {
    const filePath = path.resolve(__dirname, '..', 'tmp', 'test.pdf');
    const outPath = path.resolve(__dirname, '..', 'tmp', 'result.xlsx');
    const data = fs.readFileSync(filePath);

    const form = new FormData();
    const blob = new Blob([data], { type: 'application/pdf' });
    form.append('file', blob, 'test.pdf');

    const res = await fetch('http://10.69.139.169:3001/api/pdf-to-excel', { method: 'POST', body: form });
    if (!res.ok) {
      const txt = await res.text();
      console.error('Server error:', res.status, txt);
      process.exit(1);
    }
    const arrayBuffer = await res.arrayBuffer();
    fs.writeFileSync(outPath, Buffer.from(arrayBuffer));
    console.log('Saved', outPath);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
