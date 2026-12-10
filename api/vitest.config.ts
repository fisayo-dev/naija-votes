import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "postgresql://test:test@localhost:5432/test",
      IDENTITY_SECRET: "test-identity-secret-test-identity-secret",
      DIDIT_API_KEY: "test",
      DIDIT_WORKFLOW_ID: "00000000-0000-0000-0000-000000000000",
      DIDIT_WEBHOOK_SECRET: "test-webhook-secret",
      INTERNAL_API_KEY: "test-internal-key-test-internal-key-0000",
    },
  },
});
