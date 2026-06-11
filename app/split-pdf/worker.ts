self.onmessage = async (e) => {
  const { bytes } = e.data;
  postMessage({ progress: 30 });
  // simulate chunking
  await new Promise(r => setTimeout(r, 500));
  postMessage({ progress: 100 });
};
