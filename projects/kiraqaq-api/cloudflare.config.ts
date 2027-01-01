import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  accountId: "13e7e737a794573b99209d98c68919ce",
  worker: {
    name: "kiraqaq-api",
    entrypoint,
    compatibilityDate: "2027-01-01",
    workersDev: true,
    env: {
      STATS_KV: bindings.kv({
        id: "31fa2994773549e4a976afaf00407679",
      }),
    },
    observability: {
      enabled: true,
      logs: {
        enabled: true,
        headSamplingRate: 1,
      },
      traces: {
        enabled: true,
        headSamplingRate: 0.05,
      },
    },
  },
});
