import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { assert } from "chai";

const SSS_PROGRAM_ID = new PublicKey("dvEcUT1zy7r1deDesnvmPvsJ8zmyASyYYaWpZF6xgmp");

describe("Solana Stablecoin Standard", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  let program: Program;
  let configPda: PublicKey;
  let sss2ConfigPda: PublicKey;

  const sss2Seed = Buffer.from("sss2test000000000000000000000000");
  const sss2Authority = anchor.web3.Keypair.fromSeed(sss2Seed);

  before(async () => {
    const idl = await anchor.Program.fetchIdl(SSS_PROGRAM_ID, provider);
    if (!idl) throw new Error("IDL not found");
    program = new anchor.Program(idl, provider);

    [configPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("stablecoin"), provider.wallet.publicKey.toBuffer()],
      SSS_PROGRAM_ID
    );

    [sss2ConfigPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("stablecoin"), sss2Authority.publicKey.toBuffer()],
      SSS_PROGRAM_ID
    );

    const balance = await provider.connection.getBalance(sss2Authority.publicKey);
    if (balance < 1_000_000_000) {
      const tx = new anchor.web3.Transaction().add(
        anchor.web3.SystemProgram.transfer({
          fromPubkey: provider.wallet.publicKey,
          toPubkey: sss2Authority.publicKey,
          lamports: 2_000_000_000,
        })
      );
      await provider.sendAndConfirm(tx);
      console.log("  💸 Funded SSS-2 test wallet");
    }
  });

  describe("SSS-1: Minimal Stablecoin", () => {
    it("initializes a minimal stablecoin", async () => {
      try {
        await program.methods
          .initialize({
            name: "Test Stablecoin",
            symbol: "TUSD",
            uri: "",
            decimals: 6,
            minterQuota: new anchor.BN(0),
            enableTransferHook: false,
            enablePermanentDelegate: false,
            defaultAccountFrozen: false,
          })
          .accounts({
            authority: provider.wallet.publicKey,
            config: configPda,
            systemProgram: SystemProgram.programId,
          })
          .rpc();
      } catch (e: any) {
        if (!e.message?.includes("already in use")) throw e;
      }

      const config = await (program.account as any).stablecoinConfig.fetch(configPda);
      assert.equal(config.name, "Test Stablecoin");
      assert.equal(config.symbol, "TUSD");
      assert.equal(config.decimals, 6);
      assert.equal(config.isPaused, false);
      assert.equal(config.enableTransferHook, false);
      console.log("  ✅ SSS-1 initialized:", configPda.toBase58());
    });

    it("mints tokens", async () => {
      try {
        await program.methods
          .updateRoles({
            newMinter: provider.wallet.publicKey,
            newBurner: null,
            newPauser: null,
            newBlacklister: null,
            newSeizer: null,
            newMinterQuota: null,
          })
          .accounts({ authority: provider.wallet.publicKey, config: configPda })
          .rpc();
      } catch (_) {}

      const tx = await program.methods
        .mint(new anchor.BN(1_000_000))
        .accounts({ minter: provider.wallet.publicKey, config: configPda })
        .rpc();

      const config = await (program.account as any).stablecoinConfig.fetch(configPda);
      assert.ok(config.mintedTotal.gte(new anchor.BN(1_000_000)));
      console.log("  ✅ Minted 1,000,000 tokens. Tx:", tx);
    });

    it("pauses the stablecoin", async () => {
      await program.methods
        .pause()
        .accounts({ authority: provider.wallet.publicKey, config: configPda })
        .rpc();

      const config = await (program.account as any).stablecoinConfig.fetch(configPda);
      assert.equal(config.isPaused, true);
      console.log("  ✅ Stablecoin paused");
    });

    it("rejects mint when paused", async () => {
      try {
        await program.methods
          .mint(new anchor.BN(500_000))
          .accounts({ minter: provider.wallet.publicKey, config: configPda })
          .rpc();
        assert.fail("Should have thrown IsPaused error");
      } catch (e: any) {
        assert.include(e.message, "paused");
        console.log("  ✅ Mint correctly rejected when paused");
      }
    });

    it("unpauses the stablecoin", async () => {
      await program.methods
        .unpause()
        .accounts({ authority: provider.wallet.publicKey, config: configPda })
        .rpc();

      const config = await (program.account as any).stablecoinConfig.fetch(configPda);
      assert.equal(config.isPaused, false);
      console.log("  ✅ Stablecoin unpaused");
    });

    it("freezes an account", async () => {
      const tx = await program.methods
        .freezeAccount()
        .accounts({ authority: provider.wallet.publicKey, config: configPda })
        .rpc();
      console.log("  ✅ Account frozen. Tx:", tx);
    });

    it("thaws an account", async () => {
      const tx = await program.methods
        .thawAccount()
        .accounts({ authority: provider.wallet.publicKey, config: configPda })
        .rpc();
      console.log("  ✅ Account thawed. Tx:", tx);
    });

    it("updates roles", async () => {
      const newMinter = anchor.web3.Keypair.generate().publicKey;
      await program.methods
        .updateRoles({
          newMinter,
          newBurner: null,
          newPauser: null,
          newBlacklister: null,
          newSeizer: null,
          newMinterQuota: null,
        })
        .accounts({ authority: provider.wallet.publicKey, config: configPda })
        .rpc();

      const config = await (program.account as any).stablecoinConfig.fetch(configPda);
      assert.equal(config.minter.toBase58(), newMinter.toBase58());
      console.log("  ✅ Minter role updated to:", newMinter.toBase58());
    });
  });

  describe("SSS-2: Compliant Stablecoin", () => {
    it("initializes an SSS-2 compliant stablecoin", async () => {
      try {
        await program.methods
          .initialize({
            name: "Compliant USD",
            symbol: "CUSD",
            uri: "",
            decimals: 6,
            minterQuota: new anchor.BN(0),
            enableTransferHook: true,
            enablePermanentDelegate: true,
            defaultAccountFrozen: false,
          })
          .accounts({
            authority: sss2Authority.publicKey,
            config: sss2ConfigPda,
            systemProgram: SystemProgram.programId,
          })
          .signers([sss2Authority])
          .rpc();
      } catch (e: any) {
        if (!e.message?.includes("already in use")) throw e;
      }

      const config = await (program.account as any).stablecoinConfig.fetch(sss2ConfigPda);
      assert.equal(config.enableTransferHook, true);
      assert.equal(config.enablePermanentDelegate, true);
      console.log("  ✅ SSS-2 initialized:", sss2ConfigPda.toBase58());
    });

    it("adds an address to blacklist", async () => {
      const badActor = anchor.web3.Keypair.generate().publicKey;
      const [entryPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("blacklist"), sss2ConfigPda.toBuffer(), badActor.toBuffer()],
        SSS_PROGRAM_ID
      );

      await program.methods
        .addToBlacklist("OFAC match")
        .accounts({
          blacklister: sss2Authority.publicKey,
          config: sss2ConfigPda,
          target: badActor,
          entry: entryPda,
          systemProgram: SystemProgram.programId,
        })
        .signers([sss2Authority])
        .rpc();

      const entry = await (program.account as any).blacklistEntry.fetch(entryPda);
      assert.equal(entry.reason, "OFAC match");
      assert.equal(entry.address.toBase58(), badActor.toBase58());
      console.log("  ✅ Address blacklisted:", badActor.toBase58());
    });

    it("rejects blacklist on SSS-1 token", async () => {
      const badActor = anchor.web3.Keypair.generate().publicKey;
      const [entryPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("blacklist"), configPda.toBuffer(), badActor.toBuffer()],
        SSS_PROGRAM_ID
      );

      try {
        await program.methods
          .addToBlacklist("test")
          .accounts({
            blacklister: provider.wallet.publicKey,
            config: configPda,
            target: badActor,
            entry: entryPda,
            systemProgram: SystemProgram.programId,
          })
          .rpc();
        assert.fail("Should have thrown ComplianceNotEnabled");
      } catch (e: any) {
        assert.include(e.message, "compliance");
        console.log("  ✅ SSS-2 instruction correctly rejected on SSS-1 token");
      }
    });
  });
});
