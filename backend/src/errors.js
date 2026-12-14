class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = (m) => new HttpError(400, m);
const notFound = (what = 'Resource') => new HttpError(404, `${what} not found`);
const forbidden = (m = 'You do not have permission to perform this action') => new HttpError(403, m);
const conflict = (m) => new HttpError(409, m);
module.exports = { HttpError, bad, notFound, forbidden, conflict };
