const { setup, stage } = require('../example');
const EthBox = artifacts.require('EthBox');
const EthBoxV2 = artifacts.require('EthBoxV2');

contract('Local EthBox example', ([owner]) => {
  it('stages a second implementation without changing the proxy address', async () => {
    global.web3 = web3;
    global.artifacts = artifacts;
    const initial = await setup(EthBox, owner);
    const proxyAddress = initial.proxies.EthBox[0].address;
    const first = await EthBox.at(proxyAddress);
    await first.deposit({ from: owner, value: 1 });
    const staged = await stage(initial, EthBoxV2, owner);
    assert.notEqual(staged.contracts.EthBox.address, initial.contracts.EthBox.address);
    assert.equal(staged.proxies.EthBox[0].address, proxyAddress);
    assert.equal(web3.eth.getBalance(proxyAddress).toString(), '1');
  });
});
