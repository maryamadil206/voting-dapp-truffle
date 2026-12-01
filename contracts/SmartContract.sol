// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VotingSystem {

    // Stores candidate information
    struct Candidate {
        string name;
        uint voteCount;
    }

    // List of candidates
    Candidate[] public candidates;

    // Tracks wallets that have voted
    mapping(address => bool) public hasVoted;

    // Contract owner's wallet
    address public owner;

    // Runs automatically when contract is deployed
    constructor() {
        owner = msg.sender;

        candidates.push(Candidate("Candidate A", 0));
        candidates.push(Candidate("Candidate B", 0));
        candidates.push(Candidate("Candidate C", 0));
    }

    // Function 1: Get total candidates
    function getCandidateCount() public view returns (uint) {
        return candidates.length;
    }

    // Function 2: Get candidate details
    function getCandidate(uint index)
        public view returns (string memory, uint)
    {
        require(index < candidates.length, "Invalid candidate");

        return (
            candidates[index].name,
            candidates[index].voteCount
        );
    }

    // Function 3: Cast a vote
    function vote(uint index) public {
        require(!hasVoted[msg.sender], "Already voted");
        require(index < candidates.length, "Invalid candidate");

        hasVoted[msg.sender] = true;
        candidates[index].voteCount++;
    }

    // Function 4: Check whether a wallet has voted
    function checkIfVoted(address voter) public view returns (bool) {
        return hasVoted[voter];
    }

    // Function 5: Get contract owner's address
    function getOwner() public view returns (address) {
        return owner;
    }
}
