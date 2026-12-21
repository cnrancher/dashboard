import { isRancherSupportedVersion } from '@shell/utils/cnKubernetesVersions';
import cceConfig from '@pkg/cce-cn/util/config';
import { CCE_CLUSTER_TYPES, filterOperatingSystemOptions } from '@pkg/cce-cn/util/operatingSystems';

describe('Rancher 2.16 Kubernetes support for ACK, TKE and CCE', () => {
  it.each([
    ['1.34.99-aliyun.1', false],
    ['v1.35', true],
    ['1.36.2-aliyun.1', true],
    ['1.37', true],
    ['v1.37.12-r0', true],
    ['v1.38.0', false],
    ['1.370', false],
    ['', false],
    [null, false],
    [undefined, false],
  ] as const)('checks %s', (version, supported) => {
    expect(isRancherSupportedVersion(version)).toBe(supported);
  });

  it('keeps the CCE cgroup v2 image available for 1.37', () => {
    const options = filterOperatingSystemOptions({
      clusterVersion: 'v1.37',
      clusterType:    CCE_CLUSTER_TYPES.STANDARD_VPC,
      architecture:   'x86',
      currentOs:      '',
    });

    expect(options).toContainEqual({ label: 'Ubuntu 22.04.cgroup2', value: 'Ubuntu 22.04.cgroup2' });
  });

  it('offers the supported minor versions when CCE returns no versions', () => {
    expect(cceConfig.KUBERNETESVERSIONS.map(({ value }) => value)).toStrictEqual(['v1.35', 'v1.36', 'v1.37']);
  });
});
