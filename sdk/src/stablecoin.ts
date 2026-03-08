import {
  Connection,
  PublicKey,
  Keypair,
  SystemProgram,
} from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import {
  CreateParams,
  InitializeParams,
  MintParams,
  UpdateRolesParams,
  StablecoinConfigAccount,
} from "./types";
import { Presets, getPresetParams } from "./presets";

const SSS_PROGRAM_ID = new PublicKey(
  "dvEcUT1zy7r1deDesnvmPvsJ8zmyASyYYaWpZF6xgmp"
);

export class ComplianceClient {
  constructor(
    private program: anchor.Program,
    private configPda: PublicKey,
    private authority: Keypair
  ) {}

  async blacklistAdd(address: PublicKey, reason: string): Promise<string> {
    const [entryPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("blacklist"), this.configPda.toBuffer(), address.toBuffer()],
      SSS_PROGRAM_ID
    );
    const tx = await this.program.methods
      .addToBlacklist(reason)
      .accounts({
        blacklister: this.authority.publicKey,
        config: this.configPda,
        target: address,
        entry: entryPda,
        systemProgram: SystemProgram.programId,
      })
      .signers([this.authority])
      .rpc();
    console.log(`✅ Blacklisted ${address.toBase58()} — reason: ${reason}`);
    return tx;
  }

  async blacklistRemove(address: PublicKey): Promise<string> {
    const [entryPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("blacklist"), this.configPda.toBuffer(), address.toBuffer()],
      SSS_PROGRAM_ID
    );
    const tx = await this.program.methods
      .removeFromBlacklist()
      .accounts({
        blacklister: this.authority.publicKey,
        config: this.configPda,
        target: address,
        entry: entryPda,
      })
      .signers([this.authority])
      .rpc();
    console.log(`✅ Removed ${address.toBase58()} from blacklist`);
    return tx;
  }

  async seize(frozenAccount: PublicKey, amount: bigint): Promise<string> {
    const tx = await this.program.methods
      .seize(new anchor.BN(amount.toString()))
      .accounts({
        seizer: this.authority.publicKey,
        config: this.configPda,
      })
      .signers([this.authority])
      .rpc();
    console.log(`✅ Seized ${amount} tokens from ${frozenAccount.toBase58()}`);
    return tx;
  }
}

export class SolanaStablecoin {
  public compliance: ComplianceClient;

  private constructor(
    private program: anchor.Program,
    private configPda: PublicKey,
    private authority: Keypair,
    public readonly preset: Presets | "custom"
  ) {
    this.compliance = new ComplianceClient(program, configPda, authority);
  }

  static async create(
    connection: Connection,
    params: CreateParams
  ): Promise<SolanaStablecoin> {
    const wallet = new anchor.Wallet(params.authority);
    const provider = new anchor.AnchorProvider(connection, wallet, {
      commitment: "confirmed",
    });

    const idl = await anchor.Program.fetchIdl(SSS_PROGRAM_ID, provider);
    if (!idl) throw new Error("Could not fetch IDL from program");
    const program = new anchor.Program(idl, provider);

    const [configPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("stablecoin"), params.authority.publicKey.toBuffer()],
      SSS_PROGRAM_ID
    );

    // Resolve preset or custom extension flags
    let enableTransferHook = false;
    let enablePermanentDelegate = false;

    if (params.preset) {
      // Map string literal to Presets enum
      const presetEnum =
        params.preset === "SSS_1" ? Presets.SSS_1 : Presets.SSS_2;
      const p = getPresetParams(presetEnum);
      enableTransferHook = p.enableTransferHook ?? false;
      enablePermanentDelegate = p.enablePermanentDelegate ?? false;
    } else {
      enableTransferHook = params.extensions?.transferHook ?? false;
      enablePermanentDelegate = params.extensions?.permanentDelegate ?? false;
    }

    const initParams: InitializeParams = {
      name: params.name,
      symbol: params.symbol,
      uri: params.uri ?? "",
      decimals: params.decimals ?? 6,
      minterQuota: params.minterQuota ?? BigInt(0),
      enableTransferHook,
      enablePermanentDelegate,
      defaultAccountFrozen: false,
    };

    await program.methods
      .initialize({
        name: initParams.name,
        symbol: initParams.symbol,
        uri: initParams.uri,
        decimals: initParams.decimals,
        minterQuota: new anchor.BN(initParams.minterQuota.toString()),
        enableTransferHook: initParams.enableTransferHook,
        enablePermanentDelegate: initParams.enablePermanentDelegate,
        defaultAccountFrozen: initParams.defaultAccountFrozen,
      })
      .accounts({
        authority: params.authority.publicKey,
        config: configPda,
        systemProgram: SystemProgram.programId,
      })
      .signers([params.authority])
      .rpc();

    console.log(`✅ Stablecoin ${params.name} (${params.symbol}) initialized`);
    console.log(`   Config PDA: ${configPda.toBase58()}`);

    const presetValue: Presets | "custom" =
      params.preset === "SSS_1"
        ? Presets.SSS_1
        : params.preset === "SSS_2"
        ? Presets.SSS_2
        : "custom";

    return new SolanaStablecoin(program, configPda, params.authority, presetValue);
  }

  async mint(params: MintParams): Promise<string> {
    const tx = await this.program.methods
      .mint(new anchor.BN(params.amount.toString()))
      .accounts({
        minter: params.minter.publicKey,
        config: this.configPda,
      })
      .signers([params.minter])
      .rpc();
    console.log(`✅ Minted ${params.amount} tokens to ${params.recipient.toBase58()}`);
    return tx;
  }

  async freeze(address: PublicKey): Promise<string> {
    const tx = await this.program.methods
      .freezeAccount()
      .accounts({
        authority: this.authority.publicKey,
        config: this.configPda,
      })
      .signers([this.authority])
      .rpc();
    console.log(`✅ Frozen: ${address.toBase58()}`);
    return tx;
  }

  async thaw(address: PublicKey): Promise<string> {
    const tx = await this.program.methods
      .thawAccount()
      .accounts({
        authority: this.authority.publicKey,
        config: this.configPda,
      })
      .signers([this.authority])
      .rpc();
    console.log(`✅ Thawed: ${address.toBase58()}`);
    return tx;
  }

  async pause(): Promise<string> {
    const tx = await this.program.methods
      .pause()
      .accounts({
        authority: this.authority.publicKey,
        config: this.configPda,
      })
      .signers([this.authority])
      .rpc();
    console.log(`⏸️  Stablecoin paused`);
    return tx;
  }

  async unpause(): Promise<string> {
    const tx = await this.program.methods
      .unpause()
      .accounts({
        authority: this.authority.publicKey,
        config: this.configPda,
      })
      .signers([this.authority])
      .rpc();
    console.log(`▶️  Stablecoin unpaused`);
    return tx;
  }

  async updateRoles(params: UpdateRolesParams): Promise<string> {
    const tx = await this.program.methods
      .updateRoles({
        newMinter: params.newMinter ?? null,
        newBurner: params.newBurner ?? null,
        newPauser: params.newPauser ?? null,
        newBlacklister: params.newBlacklister ?? null,
        newSeizer: params.newSeizer ?? null,
        newMinterQuota: params.newMinterQuota
          ? new anchor.BN(params.newMinterQuota.toString())
          : null,
      })
      .accounts({
        authority: this.authority.publicKey,
        config: this.configPda,
      })
      .signers([this.authority])
      .rpc();
    console.log(`✅ Roles updated`);
    return tx;
  }

  // Use any type since IDL shape varies at runtime
  async getConfig(): Promise<StablecoinConfigAccount> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const accounts = (this.program.account as any);
    const raw = await accounts.stablecoinConfig.fetch(this.configPda);
    return raw as StablecoinConfigAccount;
  }

  getConfigAddress(): PublicKey {
    return this.configPda;
  }
}
