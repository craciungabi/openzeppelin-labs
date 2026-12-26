// Exercise the fixed EthBox example with the existing library, without the
// obsolete zos command line installer. Only a disposable local RPC is allowed.
const { App } = require('zos-lib');

function requireLocalChain() {
  const rpc = new URL(web3.currentProvider.host);
  if (rpc.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(rpc.hostname)) {
    throw new Error('Use an isolated local test chain.');
  }
  // Use zos-lib’s test provider instead of the deployment provisioner.
  process.env.NODE_ENV = 'test';
}

async function setup(EthBox, owner) {
  requireLocalChain();
  const app = await App.deploy('0.1.0', { from: owner });
  const impl = await app.setImplementation(EthBox, 'EthBox');
  const box = await app.createProxy(EthBox, 'EthBox');
  return {
    app: { address: app.address() },
    contracts: { EthBox: { address: impl.address } },
    proxies: { EthBox: [{ address: box.address }] },
  };
}

async function stage(info, EthBoxV2, owner) {
  requireLocalChain();
  const app = await App.fetch(info.app.address, { from: owner });
  const impl = await app.setImplementation(EthBoxV2, 'EthBox');
  return { ...info, contracts: { EthBox: { address: impl.address } } };
}

module.exports = { setup, stage };
