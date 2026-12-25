import { describe, expect, it } from "vitest";

import { getDeployTarget } from "@scripts/deploy-target.mts";

describe("getDeployTarget", () => {
  it("deploys master to the domain", () => {
    expect(getDeployTarget("master")).toEqual({ site: "k-marszalek", url: "https://k-marszalek.pl/" });
  });

  it("deploys a deploy branch to the subdomain and the site of its name", () => {
    expect(getDeployTarget("deploy/acme-2")).toEqual({
      site: "acme-2-k-marszalek",
      url: "https://acme-2.k-marszalek.pl/",
    });
  });

  it.each(["feature/hosting", "main", "deploy/", "deploy/Acme", "deploy/acme/next", "deploy/-acme", "deploy/acme-"])(
    "refuses to deploy %s",
    (branch) => {
      expect(() => getDeployTarget(branch)).toThrow(`The branch ${branch} does not deploy`);
    },
  );
});
