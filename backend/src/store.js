const { COLLECTIONS } = require('./db');

// Thin document store over the SQLite tables created in db.js.
function createStore(db) {
  const hydrate = (name, row) => ({ ...JSON.parse(row.data), [COLLECTIONS[name]]: row.id });
  const strip = (name, obj) => {
    const { [COLLECTIONS[name]]: _ignored, ...rest } = obj;
    return rest;
  };

  return {
    async list(name) {
      const rows = await db.all(`SELECT id, data FROM ${name} ORDER BY id`);
      return rows.map((r) => hydrate(name, r));
    },
    async get(name, id) {
      const row = await db.get(`SELECT id, data FROM ${name} WHERE id = ?`, Number(id));
      return row ? hydrate(name, row) : null;
    },
    async insert(name, obj, forcedId = null) {
      const info = await db.run(
        `INSERT INTO ${name} (id, data) VALUES (?, ?)`,
        forcedId,
        JSON.stringify(strip(name, obj))
      );
      return this.get(name, info.lastID);
    },
    async replace(name, id, obj) {
      await db.run(
        `UPDATE ${name} SET data = ? WHERE id = ?`,
        JSON.stringify(strip(name, obj)),
        Number(id)
      );
      return this.get(name, id);
    },
    async patch(name, id, patch) {
      const current = await this.get(name, id);
      if (!current) return null;
      return this.replace(name, id, { ...current, ...strip(name, patch) });
    },
    async remove(name, id) {
      const result = await db.run(`DELETE FROM ${name} WHERE id = ?`, Number(id));
      return result.changes > 0;
    },
    async count(name) {
      const row = await db.get(`SELECT COUNT(*) as c FROM ${name}`);
      return row.c;
    },
  };
}

module.exports = { createStore };
