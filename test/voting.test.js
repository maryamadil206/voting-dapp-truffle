const VotingSystem = artifacts.require("VotingSystem");

contract("VotingSystem", (accounts) => {
  let voting;

  beforeEach(async () => {
    voting = await VotingSystem.new();
  });

  it("starts with 3 candidates", async () => {
    const count = await voting.getCandidateCount();
    assert.equal(count.toNumber(), 3);
  });

  it("sets the deployer as owner", async () => {
    assert.equal(await voting.getOwner(), accounts[0]);
  });

  it("records a vote", async () => {
    await voting.vote(1, { from: accounts[1] });
    const candidate = await voting.getCandidate(1);
    assert.equal(candidate[1].toNumber(), 1);
    assert.equal(await voting.checkIfVoted(accounts[1]), true);
  });

  it("blocks double voting", async () => {
    await voting.vote(0, { from: accounts[1] });
    try {
      await voting.vote(0, { from: accounts[1] });
      assert.fail("Second vote should fail");
    } catch (err) {
      assert.include(err.message, "Already voted");
    }
  });

  it("rejects an invalid candidate", async () => {
    try {
      await voting.vote(99, { from: accounts[2] });
      assert.fail("Invalid candidate should fail");
    } catch (err) {
      assert.include(err.message, "Invalid candidate");
    }
  });
});
