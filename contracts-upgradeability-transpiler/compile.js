// Compile the sources used by the transpiler locally. It consumes the AST,
// source text and contract names, without a network or a deployment CLI.
const fs = require("node:fs");
const path = require("node:path");
const solc = require("solc");

const sources = {};
function readSource(file) {
  const valid = /^(contracts\/|@openzeppelin\/contracts(-upgradeable)?\/)[\w@./-]+\.sol$/;
  if (!valid.test(file) || file.split("/").includes("..")) {
    throw new Error("Unsupported Solidity import " + file);
  }
  if (!sources[file]) {
    const base = file.startsWith("contracts/") ? "." : "node_modules";
    sources[file] = { content: fs.readFileSync(path.join(base, file), "utf8") };
  }
  return sources[file].content;
}

for (const name of fs.readdirSync("contracts").filter(name => name.endsWith(".sol"))) {
  if (process.argv.includes("--inputs") && name.endsWith("Upgradable.sol")) continue;
  readSource("contracts/" + name);
}
const input = {
  language: "Solidity",
  sources,
  settings: { evmVersion: "paris", outputSelection: { "*": { "": ["ast"], "*": ["abi", "evm.bytecode"] } } },
};
const output = JSON.parse(solc.compile(JSON.stringify(input), { import: file => ({
  contents: readSource(file),
}) }));
const errors = (output.errors || []).filter(e => e.severity === "error");
if (errors.length) throw new Error(errors.map(e => e.formattedMessage).join("\n"));
const names = [];
fs.mkdirSync("build/contracts", { recursive: true });
for (const [sourcePath, contracts] of Object.entries(output.contracts)) {
  for (const [contractName, contract] of Object.entries(contracts)) {
    const artifact = {
      contractName, sourcePath, fileName: path.basename(sourcePath),
      ast: output.sources[sourcePath].ast, source: sources[sourcePath].content,
      abi: contract.abi, bytecode: "0x" + contract.evm.bytecode.object,
    };
    names.push(contractName);
    fs.writeFileSync("build/contracts/" + contractName + ".json", JSON.stringify(artifact));
  }
}
fs.writeFileSync("build/artifacts.json", JSON.stringify(names));
