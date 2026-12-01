module.exports = {
  networks: {
    // Ganache GUI default: 127.0.0.1:7545
    // If you use Ganache CLI ("ganache" command), change port to 8545
    development: {
      host: "127.0.0.1",
      port: 7545,
      network_id: "*"
    }
  },

  compilers: {
    solc: {
      version: "0.8.20",
      settings: {
        optimizer: { enabled: false, runs: 200 },
        evmVersion: "paris" // avoids PUSH0 errors on older Ganache
      }
    }
  }
};
