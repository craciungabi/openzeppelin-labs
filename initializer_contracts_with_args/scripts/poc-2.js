const { promisify } = require('node:util');

function rpc(method, ...args) {
  return promisify(web3.eth[method].bind(web3.eth))(...args);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function getTransactionReceipt(txid) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const receipt = await rpc('getTransactionReceipt', txid);

    if (receipt) {
      return receipt;
    } else {
      await sleep(100);
    }
  }
  throw new Error("Local transaction was not mined");
}

async function deploy(bytecode) {
  const tx = await rpc('sendTransaction', {
    from: (await rpc('getAccounts'))[0],
    to: null,
    value: 0,
    data: bytecode,
    gas: 5000000,
  });

  const receipt = await getTransactionReceipt(tx);

  return receipt.contractAddress;
}

// This is EVM assembly that, when used at the beginning of a contract, will
// return all of the code that follows it.
// 
// operation | bytecode   | stack representation
// =================================================
// push1 0D  | 0x60 0x0D  | 0x0D
// dup1      | 0x80       | 0x0D 0x0D
// codesize  | 0x38       | 0x0D 0x0D 0xCS
// sub       | 0x03       | 0x0D 0xIS
// dup1      | 0x80       | 0x0D 0xIS 0xIS
// swap2     | 0x91       | 0xIS 0xIS 0x0D
// push1 00  | 0x60 0x00  | 0xIS 0xIS 0x0D 0x00
// codecopy  | 0x39       | 0xIS
// push1 00  | 0x60 0x00  | 0xIS 0x00
// return    | 0xf3
const ASM_RETURN_REST = '600d80380380916000396000f3';

function prepareConstructor(bytecode) {
  return bytecode.replace('0x', `0x${ASM_RETURN_REST}${ASM_RETURN_REST}`);
}

function getArgs(contract, args) {
  return web3.eth.contract(contract.abi).new.getData(...args, { data: '0x' });
}

async function main() {
  const Greeter = artifacts.require('Greeter');
  const AdminUpgradeabilityProxy = artifacts.require('AdminUpgradeabilityProxy');

  const implementation = await deploy(Greeter.bytecode);
  const constructor = await deploy(prepareConstructor(Greeter.bytecode));

  const args = getArgs(Greeter, ["Hello world!"]);

  const admin = (await rpc('getAccounts'))[1];
  const proxy = await AdminUpgradeabilityProxy.new(constructor, implementation, args, { from: admin });

  const greeter = await Greeter.at(proxy.address);

  assert.equal(await greeter.greeting(), 'Hello world!');
  assert((await greeter.created()).gt(0));
  console.log(`Greeting: ${ await greeter.greeting() }`);
  console.log(`Block Nr: ${ (await greeter.created()).toString() }`);
}

contract('Initializer', () => {
  it('initializes the greeting and creation block', main);
});
