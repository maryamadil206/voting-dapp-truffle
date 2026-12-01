const fs = require("fs");
const path = require("path");
const VotingSystem = artifacts.require("VotingSystem");

module.exports = async function (deployer) {
  await deployer.deploy(VotingSystem);
  const instance = await VotingSystem.deployed();

  console.log("VotingSystem deployed at:", instance.address);

  // Save the deployed address for the frontend automatically
  const file = path.join(__dirname, "..", "frontend", "contract-address.js");
  fs.writeFileSync(
    file,
    'const CONTRACT_ADDRESS = "' + instance.address + '";\n'
  );
};
