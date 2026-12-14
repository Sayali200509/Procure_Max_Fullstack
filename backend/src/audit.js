function createAudit(db) {
  return async (req, action, entity, entityId, detail) => {
    const u = req.user || {};
    await db.run(
      'INSERT INTO audit_logs (user_id, user_name, action, entity, entity_id, detail) VALUES (?,?,?,?,?,?)',
      u.id ?? null, u.name ?? null, action, entity, entityId == null ? null : String(entityId),
      detail == null ? null : JSON.stringify(detail)
    );
  };
}
module.exports = { createAudit };
