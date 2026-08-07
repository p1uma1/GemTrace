import { ethers } from "ethers";

const DEFAULT_SEPOLIA_RPC = "https://ethereum-sepolia-rpc.publicnode.com";

export class SepoliaRelayerService {
  private rpcUrl: string;
  private privateKey: string | undefined;
  private bootstrapAmount: string;

  constructor() {
    const envUrl = process.env.SEPOLIA_RPC_URL;
    // Replace legacy/broken rpc.sepolia.org if present in env
    if (!envUrl || envUrl.includes("rpc.sepolia.org")) {
      this.rpcUrl = DEFAULT_SEPOLIA_RPC;
    } else {
      this.rpcUrl = envUrl;
    }
    this.privateKey = process.env.ADMIN_RELAYER_PRIVATE_KEY;
    this.bootstrapAmount = process.env.SEPOLIA_BOOTSTRAP_ETH_AMOUNT || "0.05";
  }

  /**
   * Transfer Sepolia Test ETH from the admin relayer wallet to an approved participant's wallet address.
   */
  async fundParticipantWallet(recipientAddress: string): Promise<{
    success: boolean;
    txHash?: string;
    amountFormatted?: string;
    error?: string;
  }> {
    if (!this.privateKey || this.privateKey.includes("your_admin_sepolia_private_key")) {
      console.warn(
        "[SepoliaRelayerService] ADMIN_RELAYER_PRIVATE_KEY is not configured in .env. Skipping automatic Sepolia gas funding."
      );
      return {
        success: false,
        error: "ADMIN_RELAYER_PRIVATE_KEY not configured in backend environment",
      };
    }

    try {
      if (!ethers.isAddress(recipientAddress)) {
        throw new Error(`Invalid Ethereum recipient address: ${recipientAddress}`);
      }

      // Use explicit static Sepolia network (Chain ID 11155111) to avoid network detection retry loops
      const sepoliaNetwork = ethers.Network.from(11155111);
      const provider = new ethers.JsonRpcProvider(this.rpcUrl, sepoliaNetwork, {
        staticNetwork: sepoliaNetwork,
      });

      const relayerWallet = new ethers.Wallet(this.privateKey, provider);

      const relayerAddress = await relayerWallet.getAddress();
      const balanceWei = await provider.getBalance(relayerAddress);
      const requiredWei = ethers.parseEther(this.bootstrapAmount);

      console.log(
        `[SepoliaRelayerService] Admin relayer (${relayerAddress}) balance: ${ethers.formatEther(balanceWei)} ETH. Funding ${recipientAddress} with ${this.bootstrapAmount} Sepolia ETH...`
      );

      if (balanceWei < requiredWei) {
        const errMsg = `[SepoliaRelayerService] Insufficient Relayer Balance (${ethers.formatEther(balanceWei)} ETH < ${this.bootstrapAmount} ETH required). Please top up relayer wallet: ${relayerAddress}`;
        console.error(errMsg);
        return { success: false, error: errMsg };
      }

      const tx = await relayerWallet.sendTransaction({
        to: recipientAddress,
        value: requiredWei,
      });

      console.log(`[SepoliaRelayerService] Transaction sent to Sepolia! TxHash: ${tx.hash}. Waiting for confirmation...`);
      const receipt = await tx.wait(1);

      console.log(`[SepoliaRelayerService] Funding successful! Confirmed in block ${receipt?.blockNumber}. TxHash: ${tx.hash}`);

      return {
        success: true,
        txHash: tx.hash,
        amountFormatted: `${this.bootstrapAmount} Sepolia ETH`,
      };
    } catch (err: any) {
      console.error("[SepoliaRelayerService] Failed to fund participant wallet:", err.message || err);
      return {
        success: false,
        error: err.message || "Failed to execute Sepolia transaction",
      };
    }
  }
}
