const fs = require('node:fs');
const example = require('./example');
const path = 'zos.local.json';

async function run() {
  global.web3 = web3;
  global.artifacts = artifacts;
  const owner = web3.eth.accounts[0];
  if (process.argv.includes('stage')) {
    const current = JSON.parse(fs.readFileSync(path, 'utf8'));
    const next = await example.stage(current, artifacts.require('EthBoxV2'), owner);
    fs.writeFileSync(path + '.new', JSON.stringify(next, null, 2), { flag: 'wx' });
    fs.renameSync(path + '.new', path);
    console.log('Staged implementation', next.contracts.EthBox.address);
    return;
  }
  if (fs.existsSync(path)) throw new Error('A local project already exists.');
  const info = await example.setup(artifacts.require('EthBox'), owner);
  fs.writeFileSync(path, JSON.stringify(info, null, 2), { flag: 'wx' });
  console.log('EthBox proxy', info.proxies.EthBox[0].address);
}

module.exports = callback => run().then(() => callback(), callback);
