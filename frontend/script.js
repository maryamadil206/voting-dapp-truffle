// CONTRACT_ADDRESS comes from contract-address.js (written by "truffle migrate")

const ABI = [
    "function getCandidateCount() view returns (uint256)",
    "function getCandidate(uint256 index) view returns (string,uint256)",
    "function vote(uint256 index)",
    "function checkIfVoted(address voter) view returns (bool)",
    "function getOwner() view returns (address)"
];

let provider, signer, contract, userAddress;

const $ = (id) => document.getElementById(id);

async function connectWallet() {
    if (!window.ethereum) {
        $("walletStatus").innerText = "Please install MetaMask.";
        return;
    }
    if (!CONTRACT_ADDRESS) {
        $("message").innerText =
            "No contract address found. Run 'truffle migrate' first (or paste it in contract-address.js).";
        return;
    }

    try {
        await window.ethereum.request({ method: "eth_requestAccounts" });

        provider = new ethers.BrowserProvider(window.ethereum);
        const network = await provider.getNetwork();

        signer = await provider.getSigner();
        userAddress = await signer.getAddress();

        // Make sure a contract really exists at this address on this network
        const code = await provider.getCode(CONTRACT_ADDRESS);
        if (code === "0x") {
            $("message").innerText =
                "No contract at this address on the current network. Switch MetaMask to your Ganache network and re-run 'truffle migrate'.";
            return;
        }

        contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

        $("walletStatus").innerText = "Connected: " + userAddress;
        $("networkStatus").innerText = "Network chain ID: " + network.chainId.toString() + " (Ganache)";
        $("connectButton").innerText = "Wallet Connected";
        $("contractInfo").innerText = "Contract Address: " + CONTRACT_ADDRESS;
        $("owner").innerText = "Contract Owner: " + (await contract.getOwner());

        await loadCandidates();
    } catch (error) {
        $("message").innerText = error.shortMessage || error.message;
    }
}

async function loadCandidates() {
    if (!contract) return;

    const candidatesDiv = $("candidates");
    candidatesDiv.innerHTML = "";

    try {
        const count = await contract.getCandidateCount();
        const alreadyVoted = await contract.checkIfVoted(userAddress);

        for (let i = 0; i < Number(count); i++) {
            const candidate = await contract.getCandidate(i);

            const card = document.createElement("div");
            card.className = "candidate";

            const heading = document.createElement("h3");
            heading.innerText = candidate[0];

            const votes = document.createElement("p");
            votes.innerText = "Votes: " + candidate[1].toString();

            const button = document.createElement("button");
            button.innerText = alreadyVoted ? "Already Voted" : "Vote for " + candidate[0];
            button.disabled = alreadyVoted;
            button.onclick = function () { castVote(i); };

            card.appendChild(heading);
            card.appendChild(votes);
            card.appendChild(button);
            candidatesDiv.appendChild(card);
        }
    } catch (error) {
        candidatesDiv.innerText = "Error loading candidates: " + error.message;
    }
}

async function castVote(index) {
    try {
        $("message").innerText = "Please confirm the transaction in MetaMask.";

        const tx = await contract.vote(index);
        $("message").innerText = "Transaction submitted. Waiting for confirmation...";

        const receipt = await tx.wait();

        $("message").innerText =
            "Your vote was recorded! Tx hash: " + tx.hash +
            " (block " + receipt.blockNumber + ")";

        await loadCandidates();
    } catch (error) {
        $("message").innerText = error.shortMessage || error.reason || error.message;
    }
}

$("connectButton").addEventListener("click", connectWallet);
$("refreshButton").addEventListener("click", loadCandidates);

if (window.ethereum) {
    window.ethereum.on("accountsChanged", () => window.location.reload());
    window.ethereum.on("chainChanged", () => window.location.reload());
}
