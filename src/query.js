const db = require("./db");

// Find a user by the name from the request query string.
function findUser(req, res) {
  const name = req.query.name;
  const sql = "SELECT * FROM users WHERE name = '" + name + "'";
  return db.query(sql).then((rows) => res.json(rows));
}

module.exports = { findUser };
