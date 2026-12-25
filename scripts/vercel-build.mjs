import { spawnSync } from "node:child_process";

const commands = process.env.VERCEL_ENV === "production"
  ? [["run", "db:migrate:deploy"], ["run", "build"]]
  : [["run", "build"]];

for (const args of commands) {
  const result = spawnSync("npm", args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  if (result.error) {
    console.error(`Failed to run npm ${args.join(" ")}: ${result.error.message}`);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
