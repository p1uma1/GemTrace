const SEPOLIA_RPC_DEFAULT = "https://ethereum-sepolia-rpc.publicnode.com";
const PASSKEY_STORAGE_KEY_PREFIX = "gemtrace_passkey_";

export interface PasskeyCredentialData {
  credentialId: string;
  rawId: string;
  walletAddress: string;
  createdAt: string;
}

/**
 * Check if an address is a valid 20-byte Ethereum address hex string.
 */
export function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Check if the browser supports WebAuthn / Passkeys.
 */
export function isPasskeySupported(): boolean {
  return (
    typeof window !== "undefined" &&
    window.PublicKeyCredential !== undefined &&
    typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === "function"
  );
}

/**
 * Register a WebAuthn Passkey bound to the participant's Sepolia Wallet Address.
 */
export async function registerWalletPasskey(
  walletAddress: string,
  userEmail: string
): Promise<PasskeyCredentialData> {
  if (!isPasskeySupported()) {
    throw new Error("WebAuthn / Passkeys are not supported in this browser.");
  }

  const challenge = new Uint8Array(32);
  window.crypto.getRandomValues(challenge);

  const userIdBuffer = new TextEncoder().encode(userEmail || walletAddress);

  const creationOptions: PublicKeyCredentialCreationOptions = {
    challenge,
    rp: {
      name: "GemTrace Traceability Platform",
      id: window.location.hostname === "localhost" ? "localhost" : window.location.hostname,
    },
    user: {
      id: userIdBuffer,
      name: userEmail || walletAddress,
      displayName: `GemTrace Wallet (${walletAddress.substring(0, 6)}...${walletAddress.substring(38)})`,
    },
    pubKeyCredParams: [
      { alg: -7, type: "public-key" }, // ES256
      { alg: -257, type: "public-key" }, // RS256
    ],
    authenticatorSelection: {
      userVerification: "preferred",
      residentKey: "preferred",
    },
    timeout: 60000,
    attestation: "none",
  };

  const credential = (await navigator.credentials.create({
    publicKey: creationOptions,
  })) as PublicKeyCredential | null;

  if (!credential) {
    throw new Error("Passkey registration was cancelled or failed.");
  }

  const credentialData: PasskeyCredentialData = {
    credentialId: credential.id,
    rawId: bufferToBase64Url(credential.rawId),
    walletAddress,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(
    `${PASSKEY_STORAGE_KEY_PREFIX}${walletAddress.toLowerCase()}`,
    JSON.stringify(credentialData)
  );

  return credentialData;
}

/**
 * Retrieve saved Passkey credential metadata for a given wallet address.
 */
export function getSavedWalletPasskey(walletAddress: string): PasskeyCredentialData | null {
  if (!walletAddress) return null;
  const raw = localStorage.getItem(`${PASSKEY_STORAGE_KEY_PREFIX}${walletAddress.toLowerCase()}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Request biometric authorization (Passkey assertion) to sign a Sepolia Blockchain Transaction.
 */
export async function signTransactionWithPasskey(
  walletAddress: string,
  transactionSummary: string
): Promise<{
  authorized: boolean;
  signature: string;
  clientDataJSON: string;
  authenticatorData: string;
}> {
  if (!isPasskeySupported()) {
    throw new Error("WebAuthn / Passkeys are not supported in this browser.");
  }

  const passkeyData = getSavedWalletPasskey(walletAddress);
  const challenge = new TextEncoder().encode(transactionSummary + "_" + Date.now());

  const getOptions: PublicKeyCredentialRequestOptions = {
    challenge,
    timeout: 60000,
    userVerification: "required",
    rpId: window.location.hostname === "localhost" ? "localhost" : window.location.hostname,
  };

  if (passkeyData?.rawId) {
    getOptions.allowCredentials = [
      {
        id: base64UrlToBuffer(passkeyData.rawId),
        type: "public-key",
      },
    ];
  }

  const assertion = (await navigator.credentials.get({
    publicKey: getOptions,
  })) as PublicKeyCredential | null;

  if (!assertion) {
    throw new Error("Biometric passkey authorization failed or was cancelled.");
  }

  const response = assertion.response as AuthenticatorAssertionResponse;

  return {
    authorized: true,
    signature: bufferToBase64Url(response.signature),
    clientDataJSON: bufferToBase64Url(response.clientDataJSON),
    authenticatorData: bufferToBase64Url(response.authenticatorData),
  };
}

/**
 * Fetch Sepolia ETH balance for a participant's wallet address via native JSON-RPC fetch.
 */
export async function fetchSepoliaBalance(walletAddress: string): Promise<string> {
  if (!walletAddress || !isValidEthereumAddress(walletAddress)) return "0.0000";
  try {
    const res = await fetch(SEPOLIA_RPC_DEFAULT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        method: "eth_getBalance",
        params: [walletAddress, "latest"],
        id: 1,
      }),
    });
    const data = await res.json();
    if (data && data.result) {
      const balanceWei = BigInt(data.result);
      const ethVal = Number(balanceWei) / 1e18;
      return ethVal.toFixed(4);
    }
    return "0.0000";
  } catch (err) {
    console.warn("Could not fetch Sepolia ETH balance:", err);
    return "0.0000";
  }
}

// Helpers
function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBuffer(base64url: string): ArrayBuffer {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (base64.length % 4)) % 4;
  const padded = base64 + "=".repeat(padLen);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}
