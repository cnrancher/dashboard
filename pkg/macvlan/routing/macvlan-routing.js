import { MACVLAN_INSTALL_ROUTE, FLATNETWORK_INSTALL_ROUTE, MACVLAN_IP_PRODUCT_NAME, MACVLAN_IP_PRODUCT_NAME_V2 } from '../config/macvlan-types';
import MacvlanResourceIps from '../pages/macvlanIp.vue';
import FlatnetworkResourceIps from '../pages/flatnetworkIp.vue';
import InstallView from '../components/InstallView.vue';

const routes = [
  {
    name:      MACVLAN_INSTALL_ROUTE,
    path:      '/c/:cluster/:product/installView/v1',
    props:     { version: 'v1' },
    component: InstallView
  },
  {
    name:      FLATNETWORK_INSTALL_ROUTE,
    path:      '/c/:cluster/:product/installView/v2',
    props:     { version: 'v2' },
    component: InstallView
  },
  {
    name:      `${ MACVLAN_IP_PRODUCT_NAME }-c-cluster-resource-ip`,
    path:      `/c/:cluster/:product/:resource/ip/:id/v1`,
    component: MacvlanResourceIps,
  },
  {
    name:      `${ MACVLAN_IP_PRODUCT_NAME_V2 }-c-cluster-resource-ip`,
    path:      `/c/:cluster/:product/:resource/ip/:id/v2`,
    component: FlatnetworkResourceIps,
  },
];

export default routes;
