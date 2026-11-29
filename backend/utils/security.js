// Hachage des mots de passe (scrypt, intégré à Node : aucune dépendance)
const crypto = require("crypto");

function hash(password) {
  const salt = crypto.randomBytes(8).toString("hex");
  return salt + ":" + crypto.scryptSync(password, salt, 32).toString("hex");
}

function verify(password, stored) {
  const [salt, key] = stored.split(":");
  return crypto.timingSafeEqual(Buffer.from(key, "hex"), crypto.scryptSync(password, salt, 32));
}

module.exports = { hash, verify };
