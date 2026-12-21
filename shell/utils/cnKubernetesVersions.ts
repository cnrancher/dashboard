export const SUPPORTED_KUBERNETES_VERSIONS = ['v1.35', 'v1.36', 'v1.37'];

export function isRancherSupportedVersion(version?: string | null): boolean {
  const minor = version?.match(/^v?(\d+\.\d+)(?:\.\d+)?(?:[-+].*)?$/)?.[1];

  return !!minor && SUPPORTED_KUBERNETES_VERSIONS.includes(`v${ minor }`);
}
