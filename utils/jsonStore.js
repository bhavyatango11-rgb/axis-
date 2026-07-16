const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

/**
 * Simple key-value JSON file store for singleton documents (site stats,
 * SEO settings) as opposed to the array-based `Collection` used for CRUD entities.
 */
class Store {
  constructor(name, defaults = {}) {
    this.file = path.join(DATA_DIR, `${name}.json`);
    this.defaults = defaults;
  }

  get() {
    if (!fs.existsSync(this.file)) return { ...this.defaults };
    const raw = fs.readFileSync(this.file, 'utf-8').trim();
    if (!raw) return { ...this.defaults };
    return { ...this.defaults, ...JSON.parse(raw) };
  }

  set(data) {
    const merged = { ...this.get(), ...data };
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(merged, null, 2), 'utf-8');
    fs.renameSync(tmp, this.file);
    return merged;
  }
}

module.exports = { Store };
