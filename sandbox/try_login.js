async function tryLogin(port, username, password) {
  const r = await fetch(`http://localhost:${port}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ username, password }),
  });
  return r.text();
}

(async () => {
  for (const port of [3000, 3001]) {
    console.log(`Port ${port}, normal login: `, await tryLogin(port, "admin", "secret123"));
    console.log(`Port ${port}, wrong password:`, await tryLogin(port, "admin", "wrong"));
    console.log(`Port ${port}, attack:        `, await tryLogin(port, "' OR '1'='1' --", "x"));
  }
})();