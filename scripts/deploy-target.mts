/** Where a branch deploys: the site of Firebase Hosting and the address the site is built for. */
export type DeployTarget = Readonly<{ site: string; url: string }>;

const domain = "k-marszalek.pl";
const mainSite = "k-marszalek";
const branchPrefix = "deploy/";
// A subdomain and the ID of a site take lowercase letters, digits, and inner hyphens.
const namePattern = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

/** `master` goes to the domain, `deploy/<name>` to its subdomain; no other branch deploys. */
export function getDeployTarget(branch: string): DeployTarget {
  if (branch === "master") return { site: mainSite, url: `https://${domain}/` };

  const name = branch.startsWith(branchPrefix) ? branch.slice(branchPrefix.length) : "";

  if (!namePattern.test(name)) throw new Error(`The branch ${branch} does not deploy: use master or deploy/<name>.`);

  return { site: `${name}-${mainSite}`, url: `https://${name}.${domain}/` };
}
