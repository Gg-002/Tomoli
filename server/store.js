const fs = require('node:fs/promises');
const path = require('node:path');

function createStore(filePath) {
  const absolutePath = path.resolve(filePath);
  let queue = Promise.resolve();

  async function ensureDir() {
    await fs.mkdir(path.dirname(absolutePath), { recursive: true });
  }

  function append(record) {
    const line = JSON.stringify(record) + '\n';
    queue = queue.then(async () => {
      await ensureDir();
      await fs.appendFile(absolutePath, line, 'utf8');
    });
    return queue;
  }

  return { append };
}

module.exports = { createStore };
