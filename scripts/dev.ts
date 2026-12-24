export {};

const server = Bun.spawn(["bun", "--watch", "server/index.ts"], {
  stdout: "inherit",
  stderr: "inherit",
  env: { ...process.env, PORT: process.env.PORT || "3001" },
});

const client = Bun.spawn(["bun", "--bun", "vite"], {
  stdout: "inherit",
  stderr: "inherit",
});

function cleanup() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

await Promise.race([server.exited, client.exited]);
cleanup();
