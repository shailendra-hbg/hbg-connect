/* Research For Good "Live Alert" API (https://docs.researchforgood.com/RFGAPI/livealert/apidocs/). Every command is a
   signed POST to one address. Mock mode answers locally; their docs list no test server. */

import { config } from "../../config.js";
import { createCaller, PartnerError } from "../../lib/partner-http.js";
import { apiHash } from "./signature.js";

export const RFG_BASE_URL = "https://api.researchforgood.com/API";

export type RfgValue = { choice?: number; min?: number; max?: number };
export type RfgDatapoint = { name: string; values: RfgValue[] };
export type RfgProject = {
  rfg_id: string; title: string; country: string; cpi: string; estimatedIR: number; estimatedLOI: number; desiredCompletes: number; currentCompletes: number;
  state: number; datapoints: string[]; isRecontact?: boolean; type?: number; phoneSupported?: number; tabletSupported?: number;
};
export type RfgTargeting = Omit<RfgProject, "datapoints"> & {
  datapoints?: RfgDatapoint[]; quotas?: { Datapoints?: RfgDatapoint[]; completesLeft?: number; startsLeft?: number }[];
  excludeNonMatching?: boolean; quotaThrottle?: number;
};

const mockProject = (n: number): RfgProject => {
  const desired = 100 + (n % 3) * 100;
  return {
    rfg_id: `RFG00720${n}-001`, title: `RFG Study ${["US", "GB", "IN"][n % 3]} ${7200 + n}`, country: ["US", "GB", "IN"][n % 3], cpi: `$${(2.5 + (n % 4)).toFixed(2)}`,
    estimatedIR: 30 + (n % 5) * 10, estimatedLOI: 8 + (n % 4) * 4, desiredCompletes: desired, currentCompletes: (n % 6) * 10, state: n === 7 ? 3 : 2,
    datapoints: n === 5 ? ["Age", "Gender", "Household Income"] : ["Age", "Gender"], isRecontact: false, type: 1, phoneSupported: n === 3 ? 2 : 1, tabletSupported: 1,
  };
};
const mock = {
  inventory: () => ({ projects: Array.from({ length: 9 }, (_, n) => mockProject(n)) }),
  targeting: (id: string): RfgTargeting => {
    const n = Number(id.slice(3, 9)) - 7200;
    return {
      ...mockProject(n),
      datapoints: [{ name: "Age", values: [{ min: 18, max: 60 }] }, { name: "Gender", values: [{ choice: 1 }, { choice: 2 }] }],
      quotas: n % 2 ? [{ Datapoints: [{ name: "Gender", values: [{ choice: 1 }] }, { name: "Age", values: [{ min: 18, max: 24 }] }], completesLeft: 0 }] : [],
    };
  },
};

export function createRfgClient(integrationId: number) {
  const { mode, apid, secret, baseUrl } = config.rfg;
  const http = createCaller({
    integrationId, mode, base: baseUrl || RFG_BASE_URL, token: apid && secret, tokenName: "RFG_APID and RFG_SECRET",
    /* signed again on every attempt: their clock check allows 60 seconds */
    request: (base, body) => {
      const time = Math.floor(Date.now() / 1000);
      return [`${base}?apid=${encodeURIComponent(apid)}&time=${time}&hash=${apiHash(time, body!, secret)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body }];
    },
    unwrap: (b) => {
      const r = b as { result: number; message?: string; response: unknown };
      if (r.result !== 0) throw new PartnerError(r.message || `RFG returned result ${r.result}`, "API_STATUS", 200);
      return r.response;
    },
  });
  const call = <T,>(command: string, params: object, mocked: () => T) => http.get<T>(command, mocked, JSON.stringify({ command, ...params }));
  return {
    get calls() { return http.calls; },
    inventory: async () => (await call("livealert/inventory/1", {}, mock.inventory)).projects,
    targeting: (rfg_id: string) => call("livealert/targeting/1", { rfg_id }, () => mock.targeting(rfg_id)),
    link: async (rfg_id: string) => (await call("livealert/createLink/1", { rfg_id }, () => ({ link: `https://survey.example.com/live/survey/MOCK?rfg=${rfg_id}` }))).link,
  };
}
