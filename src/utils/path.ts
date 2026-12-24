/** The path with the trailing slash of the static export, such as an address from the router. */
export function withTrailingSlash(pathname: string) {
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}
