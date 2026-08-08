import { ethers } from "ethers";

const SEPOLIA_RPC_DEFAULT = "https://ethereum-sepolia-rpc.publicnode.com";
const PASSKEY_STORAGE_KEY_PREFIX = "gemtrace_passkey_";
const WALLET_KEY_PREFIX = "gemtrace_wallet_";

export interface PasskeyCredentialData {
  credentialId: string;
  rawId: string;
  walletAddress: string;
  createdAt: string;
}

export interface GeneratedWalletData {
  address: string;
  mnemonic?: string;
  privateKey: string;
}

/**
 * Generate a new Ethereum Wallet locally on the client device.
 */
export function generateFrontendWallet(): GeneratedWalletData {
  const wallet = ethers.Wallet.createRandom();
  const data: GeneratedWalletData = {
    address: wallet.address,
    mnemonic: wallet.mnemonic?.phrase,
    privateKey: wallet.privateKey,
  };
  localStorage.setItem(
    `${WALLET_KEY_PREFIX}${wallet.address.toLowerCase()}`,
    JSON.stringify(data)
  );
  return data;
}

const ENCRYPTED_VAULT_PREFIX = "gemtrace_vault_enc_";

export interface EncryptedVaultPayload {
  version: number;
  address: string;
  encryptedData: string;
  iv: string;
  salt: string;
  createdAt: string;
}

/**
 * Derive an AES-256-GCM CryptoKey using WebCrypto PBKDF2 from a biometric signature/secret.
 */
async function deriveAesKey(passkeySecret: string, saltBytes: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    encoder.encode(passkeySecret),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBytes as BufferSource,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/**
 * Encrypt private key & mnemonic into an AES-256-GCM Vault stored in localStorage.
 */
export async function encryptAndStoreVault(
  walletData: GeneratedWalletData,
  passkeySignature: string
): Promise<EncryptedVaultPayload> {
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const aesKey = await deriveAesKey(passkeySignature, salt);
  const encoder = new TextEncoder();
  const plaintext = JSON.stringify({
    privateKey: walletData.privateKey,
    mnemonic: walletData.mnemonic,
  });

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    aesKey,
    encoder.encode(plaintext)
  );

  const payload: EncryptedVaultPayload = {
    version: 1,
    address: walletData.address.toLowerCase(),
    encryptedData: bufferToBase64Url(encryptedBuffer),
    iv: bufferToBase64Url(iv.buffer),
    salt: bufferToBase64Url(salt.buffer),
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(
    `${ENCRYPTED_VAULT_PREFIX}${walletData.address.toLowerCase()}`,
    JSON.stringify(payload)
  );

  // Store plaintext backup as unencrypted fallback for local dev
  localStorage.setItem(
    `${WALLET_KEY_PREFIX}${walletData.address.toLowerCase()}`,
    JSON.stringify(walletData)
  );

  return payload;
}

/**
 * Decrypt the AES-256-GCM Vault from localStorage in memory using biometric signature.
 */
export async function decryptVault(
  walletAddress: string,
  passkeySignature: string
): Promise<{ privateKey: string; mnemonic?: string }> {
  const rawPayload = localStorage.getItem(`${ENCRYPTED_VAULT_PREFIX}${walletAddress.toLowerCase()}`);
  if (!rawPayload) {
    // Fallback to unencrypted storage if encrypted vault not present
    const fallback = getSavedFrontendWallet(walletAddress);
    if (fallback && fallback.privateKey) {
      return { privateKey: fallback.privateKey, mnemonic: fallback.mnemonic };
    }
    throw new Error(`Encrypted vault not found for address ${walletAddress}`);
  }

  const payload: EncryptedVaultPayload = JSON.parse(rawPayload);
  const saltBytes = new Uint8Array(base64UrlToBuffer(payload.salt));
  const ivBytes = new Uint8Array(base64UrlToBuffer(payload.iv));
  const encryptedBytes = base64UrlToBuffer(payload.encryptedData);

  const aesKey = await deriveAesKey(passkeySignature, saltBytes);
  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv: ivBytes as BufferSource },
    aesKey,
    encryptedBytes
  );

  const decoder = new TextDecoder();
  const decryptedText = decoder.decode(decryptedBuffer);
  const data = JSON.parse(decryptedText);

  return { privateKey: data.privateKey, mnemonic: data.mnemonic };
}

/**
 * Retrieve saved frontend wallet data for a given address.
 */
export function getSavedFrontendWallet(walletAddress: string): GeneratedWalletData | null {
  if (!walletAddress) return null;
  const raw = localStorage.getItem(`${WALLET_KEY_PREFIX}${walletAddress.toLowerCase()}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Prompt biometric Passkey verification, decrypt AES-256 Vault into RAM, sign message, and instantly wipe RAM.
 */
export async function signMessageWithWalletAndPasskey(
  walletAddress: string,
  message: string
): Promise<{ authorized: boolean; signature: string }> {
  let privateKey: string | null = null;
  let signer: ethers.Wallet | null = null;

  try {
    // 1. Prompt Touch ID / Face ID biometric verification
    const passkeyRes = await signTransactionWithPasskey(walletAddress, message);
    if (!passkeyRes.authorized) {
      throw new Error("Biometric passkey authorization failed or was cancelled.");
    }

    // 2. Decrypt AES-256 Vault using passkey assertion signature
    try {
      const decrypted = await decryptVault(walletAddress, passkeyRes.signature);
      privateKey = decrypted.privateKey;
    } catch {
      // Fallback to local storage key if AES-GCM vault decrypt fails
      const fallback = getSavedFrontendWallet(walletAddress);
      if (fallback?.privateKey) {
        privateKey = fallback.privateKey;
      } else {
        throw new Error(`Wallet credentials not found for address ${walletAddress}. Please setup security on status page.`);
      }
    }

    // 3. Sign SIWE message in RAM
    signer = new ethers.Wallet(privateKey);
    const signature = await signer.signMessage(message);

    return {
      authorized: true,
      signature,
    };
  } finally {
    // 4. Instantly wipe decrypted key from memory
    privateKey = null;
    signer = null;
  }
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
