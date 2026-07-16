const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

// Serializes writes per-file so concurrent requests can't interleave and corrupt data.
const writeQueues = new Map();

function filePath(collection) {
  return path.join(DATA_DIR, `${collection}.json`);
}

function readSync(collection) {
  const file = filePath(collection);
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, 'utf-8').trim();
  if (!raw) return [];
  return JSON.parse(raw);
}

function writeSync(collection, data) {
  const file = filePath(collection);
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, file);
}

function queueWrite(collection, mutator) {
  const prev = writeQueues.get(collection) || Promise.resolve();
  const next = prev
    .catch(() => {})
    .then(() => {
      const data = readSync(collection);
      const result = mutator(data);
      writeSync(collection, data);
      return result;
    });
  writeQueues.set(collection, next);
  return next;
}

function nextId(data) {
  return data.reduce((max, item) => Math.max(max, item.id || 0), 0) + 1;
}

/**
 * Minimal file-backed JSON "collection" store. Not for high write concurrency,
 * but perfectly adequate for a marketing site's admin CRUD + lead capture volume.
 */
class Collection {
  constructor(name) {
    this.name = name;
  }

  all() {
    return readSync(this.name);
  }

  findById(id) {
    return this.all().find((item) => item.id === Number(id));
  }

  find(predicate) {
    return this.all().filter(predicate);
  }

  findOne(predicate) {
    return this.all().find(predicate);
  }

  create(item) {
    return queueWrite(this.name, (data) => {
      const record = {
        id: nextId(data),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...item,
      };
      data.push(record);
      return record;
    });
  }

  update(id, updates) {
    return queueWrite(this.name, (data) => {
      const idx = data.findIndex((item) => item.id === Number(id));
      if (idx === -1) return null;
      data[idx] = { ...data[idx], ...updates, id: data[idx].id, updatedAt: new Date().toISOString() };
      return data[idx];
    });
  }

  delete(id) {
    return queueWrite(this.name, (data) => {
      const idx = data.findIndex((item) => item.id === Number(id));
      if (idx === -1) return false;
      data.splice(idx, 1);
      return true;
    });
  }

  replaceAll(newData) {
    return queueWrite(this.name, (data) => {
      data.length = 0;
      data.push(...newData);
      return data;
    });
  }
}

module.exports = { Collection };
