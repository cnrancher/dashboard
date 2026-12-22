import { shallowMount } from '@vue/test-utils';
import NamespaceQuotaRow from '@shell/components/form/ResourceQuota/NamespaceQuotaRow.vue';
import { RANCHER_TYPES } from '@shell/components/form/ResourceQuota/shared';

describe('NamespaceQuotaRow', () => {
  it.each([
    ['limitsCpu', '4', '1500m', '1500m', '1500m'],
    ['requestsCpu', '2', '750m', '750m', '750m'],
    ['limitsCpu', '4000m', '1.5', '3', '2500m'],
    ['requestsCpu', '2000m', '750m', '750m', '750m'],
    ['requestsCpu', '1', '1200m', '500m', '0m'],
    ['limitsMemory', '4Gi', '1536Mi', '1536Mi', '1536Mi'],
    ['pods', '20', '8', '8', '8'],
  ])('normalizes %s with a project limit of %s and sibling quota of %s', (type, projectLimit, sibling, current, expected) => {
    const wrapper = shallowMount(NamespaceQuotaRow, {
      props: {
        mode:                         'edit',
        type,
        types:                        RANCHER_TYPES,
        value:                        { limit: { [type]: current } },
        namespace:                    { id: 'dev' },
        projectResourceQuotaLimits:   { [type]: projectLimit },
        namespaceResourceQuotaLimits: [
          { id: 'dev', [type]: current },
          { id: 'test', [type]: sibling },
        ],
      },
      global: {
        mocks:      { $store: { getters: { 'i18n/t': (key: string) => key } } },
        directives: { 'clean-tooltip': {} },
      },
    });

    expect(wrapper.emitted('update:value')).toStrictEqual([[type, expected, '']]);
  });
});
