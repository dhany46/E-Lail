export function createVersionMetadata({
  packageVersion,
  vercelCommitSha = '',
  buildTime,
}) {
  const version = packageVersion?.trim();
  const builtAt = buildTime?.trim();
  const commitSha = vercelCommitSha.trim();

  if (!version || !builtAt) {
    throw new Error('packageVersion and buildTime are required');
  }

  return {
    version,
    buildId: commitSha || `${version}-${builtAt}`,
    builtAt,
  };
}
