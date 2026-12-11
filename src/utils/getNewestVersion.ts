// for the --newest-version flag

export async function getNewestVersion(pkg: string) {
  const res = await fetch(`https://registry.npmjs.org/${pkg}`);
  const data = await res.json();
  return data["dist-tags"].latest;
}
