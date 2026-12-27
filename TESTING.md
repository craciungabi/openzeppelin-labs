## Local maintenance checks

These are historical, independent experiments. Use disposable test data and a loopback-only simulation. Do not use wallets, real tokens or a public RPC endpoint.

Run `npm ci --ignore-scripts` in the experiment directory with Node 24. The 16 Truffle examples use Truffle 4.1.17 to retain the original Solidity 0.4 compiler. The two initializer examples run as tests instead of requiring Buidler. The governance example uses zos-lib directly. It does not need the old zos CLI or package installer.

For this update the 16 suites were run against a temporary Hardhat 3 simulated chain with a fresh snapshot for each suite. Truffle's internal test server could not connect reliably on macOS. To reproduce locally, use a temporary working copy, start a disposable Hardhat node on 127.0.0.1 and set the Truffle network named local to that node's port. Run `npx --no-install truffle test --network local`. Stop the simulation when finished.

For contracts-upgradeability-transpiler run `npm test` in a temporary working copy. It compiles the examples using local solc, regenerates the sample transformations and compiles them again. It uses Solidity 0.8.39 with OpenZeppelin Contracts and Contracts Upgradeable 4.9.6. The ERC20 example maps to the official ERC20Upgradeable implementation. The generated examples target new local fixtures only. Their bytecode and storage layouts have changed. Never use them to upgrade an existing deployment.

The pinned legacy toolchains are for compatibility tests only. A dependency scan of the package locks does not inspect every library bundled inside legacy compiler binaries.
