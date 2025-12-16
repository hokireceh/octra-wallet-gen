import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import nacl from "tweetnacl";
import bip39 from "bip39";
import prompts from "prompts";

const __filename: string = fileURLToPath(import.meta.url);
const __dirname: string = path.dirname(__filename);

// Types
interface WalletData {
  mnemonic: string[];
  seed_hex: string;
  master_chain_hex: string;
  private_key_hex: string;
  public_key_hex: string;
  private_key_b64: string;
  public_key_b64: string;
  address: string;
  entropy_hex: string;
  test_message: string;
  test_signature: string;
  signature_valid: boolean;
}

interface MasterKey {
  masterPrivateKey: Buffer;
  masterChainCode: Buffer;
}

interface ChildKey {
  childPrivateKey: Buffer;
  childChainCode: Buffer;
}

interface DerivedPath {
  key: Buffer;
  chain: Buffer;
}

const BASE58_ALPHABET: string =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

// Helper functions
function bufferToHex(buffer: Buffer | Uint8Array): string {
  return Buffer.from(buffer).toString("hex");
}

function base64Encode(buffer: Buffer | Uint8Array): string {
  return Buffer.from(buffer).toString("base64");
}

function base58Encode(buffer: Buffer): string {
  if (buffer.length === 0) return "";

  let num: bigint = BigInt("0x" + buffer.toString("hex"));
  let encoded: string = "";

  while (num > 0n) {
    const remainder: bigint = num % 58n;
    num = num / 58n;
    encoded = BASE58_ALPHABET[Number(remainder)] + encoded;
  }

  for (let i = 0; i < buffer.length && buffer[i] === 0; i++) {
    encoded = "1" + encoded;
  }

  return encoded;
}

function generateEntropy(strength: number = 128): Buffer {
  if (![128, 160, 192, 224, 256].includes(strength)) {
    throw new Error("Strength must be 128, 160, 192, 224 or 256 bits");
  }
  return crypto.randomBytes(strength / 8);
}

function deriveMasterKey(seed: Buffer): MasterKey {
  const key: Buffer = Buffer.from("Octra seed", "utf8");
  const mac: Buffer = crypto.createHmac("sha512", key).update(seed).digest();

  const masterPrivateKey: Buffer = mac.slice(0, 32);
  const masterChainCode: Buffer = mac.slice(32, 64);

  return { masterPrivateKey, masterChainCode };
}

function deriveChildKeyEd25519(
  privateKey: Buffer,
  chainCode: Buffer,
  index: number
): ChildKey {
  let data: Buffer;

  if (index >= 0x80000000) {
    data = Buffer.concat([
      Buffer.from([0x00]),
      privateKey,
      Buffer.from([
        (index >>> 24) & 0xff,
        (index >>> 16) & 0xff,
        (index >>> 8) & 0xff,
        index & 0xff,
      ]),
    ]);
  } else {
    const keyPair = nacl.sign.keyPair.fromSeed(privateKey);
    const publicKey: Buffer = Buffer.from(keyPair.publicKey);
    data = Buffer.concat([
      publicKey,
      Buffer.from([
        (index >>> 24) & 0xff,
        (index >>> 16) & 0xff,
        (index >>> 8) & 0xff,
        index & 0xff,
      ]),
    ]);
  }

  const mac: Buffer = crypto
    .createHmac("sha512", chainCode)
    .update(data)
    .digest();
  const childPrivateKey: Buffer = mac.slice(0, 32);
  const childChainCode: Buffer = mac.slice(32, 64);

  return { childPrivateKey, childChainCode };
}

function derivePath(seed: Buffer, path: number[]): DerivedPath {
  const { masterPrivateKey, masterChainCode }: MasterKey =
    deriveMasterKey(seed);
  let key: Buffer = masterPrivateKey;
  let chain: Buffer = masterChainCode;

  for (const index of path) {
    const derived: ChildKey = deriveChildKeyEd25519(key, chain, index);
    key = derived.childPrivateKey;
    chain = derived.childChainCode;
  }

  return { key, chain };
}

function createOctraAddress(publicKey: Buffer): string {
  const hash: Buffer = crypto.createHash("sha256").update(publicKey).digest();
  const base58Hash: string = base58Encode(hash);
  return "oct" + base58Hash;
}

function generateWalletFast(): WalletData {
  const entropy: Buffer = generateEntropy(128);
  const mnemonic: string = bip39.entropyToMnemonic(entropy.toString("hex"));
  const mnemonicWords: string[] = mnemonic.split(" ");
  const seed: Buffer = bip39.mnemonicToSeedSync(mnemonic);
  const { masterPrivateKey, masterChainCode }: MasterKey =
    deriveMasterKey(seed);
  const keyPair = nacl.sign.keyPair.fromSeed(masterPrivateKey);
  const privateKeyRaw: Buffer = Buffer.from(keyPair.secretKey.slice(0, 32));
  const publicKeyRaw: Buffer = Buffer.from(keyPair.publicKey);
  const address: string = createOctraAddress(publicKeyRaw);

  const testMessage: string =
    '{"from":"test","to":"test","amount":"1000000","nonce":1}';
  const messageBytes: Buffer = Buffer.from(testMessage, "utf8");
  const signature: Uint8Array = nacl.sign.detached(
    messageBytes,
    keyPair.secretKey
  );
  const signatureB64: string = base64Encode(signature);
  const signatureValid: boolean = nacl.sign.detached.verify(
    messageBytes,
    signature,
    keyPair.publicKey
  );

  return {
    mnemonic: mnemonicWords,
    seed_hex: bufferToHex(seed),
    master_chain_hex: bufferToHex(masterChainCode),
    private_key_hex: bufferToHex(privateKeyRaw),
    public_key_hex: bufferToHex(publicKeyRaw),
    private_key_b64: base64Encode(privateKeyRaw),
    public_key_b64: base64Encode(publicKeyRaw),
    address: address,
    entropy_hex: bufferToHex(entropy),
    test_message: testMessage,
    test_signature: signatureB64,
    signature_valid: signatureValid,
  };
}

function displayWallet(wallet: WalletData, index: number = 1) {
  console.log(`\n${"═".repeat(60)}`);
  console.log(`WALLET ${index}`);
  console.log("═".repeat(60));
  console.log(`Address: ${wallet.address}`);
  console.log(`Mnemonic: ${wallet.mnemonic.join(" ")}`);
  console.log(`Private Key (B64): ${wallet.private_key_b64}`);
  console.log(`Public Key (B64): ${wallet.public_key_b64}`);
  console.log(`Signature Valid: ${wallet.signature_valid ? "✓" : "✗"}`);
}

function saveWalletsToFile(wallets: WalletData[]): string {
  const timestamp: number = Math.floor(Date.now() / 1000);
  const filename: string = `octra_wallets_${timestamp}.txt`;

  let content: string = `OCTRA WALLETS
${"=".repeat(50)}

SECURITY WARNING: KEEP THIS FILE SECURE AND NEVER SHARE YOUR PRIVATE KEYS!

Generated: ${new Date().toISOString().replace("T", " ").slice(0, 19)}
Total Wallets: ${wallets.length}
Address Format: oct + Base58(SHA256(pubkey))
Signature Algorithm: Ed25519

${"=".repeat(50)}
`;

  wallets.forEach((data, index) => {
    content += `
WALLET ${index + 1}
${"-".repeat(50)}
Address: ${data.address}
Mnemonic: ${data.mnemonic.join(" ")}
Private Key (B64): ${data.private_key_b64}
Public Key (B64): ${data.public_key_b64}
`;
  });

  fs.writeFileSync(filename, content);
  return filename;
}

async function mainMenu() {
  console.clear();
  console.log("╔════════════════════════════════════════╗");
  console.log("║   OCTRA WALLET GENERATOR - CLI v1.0   ║");
  console.log("╚════════════════════════════════════════╝\n");

  const response = await prompts({
    type: "select",
    name: "menu",
    message: "Select an option:",
    choices: [
      { title: "Generate Wallet(s)", value: "generate" },
      { title: "Exit", value: "exit" },
    ],
  });

  if (response.menu === "exit") {
    console.log("\nGoodbye!");
    process.exit(0);
  }

  if (response.menu === "generate") {
    await generateMenu();
  }
}

async function generateMenu() {
  console.clear();
  console.log("╔════════════════════════════════════════╗");
  console.log("║        GENERATE WALLET(S)             ║");
  console.log("╚════════════════════════════════════════╝\n");

  let count = 1;
  let validInput = false;
  
  while (!validInput) {
    const countInput = await prompts({
      type: "number",
      name: "value",
      message: "How many wallets to generate? (1-100)",
      initial: 1,
    });

    const num = parseInt(String(countInput.value), 10);
    if (!isNaN(num) && num >= 1 && num <= 100) {
      count = num;
      validInput = true;
    } else {
      console.log("❌ Please enter a number between 1 and 100\n");
    }
  }

  const response = await prompts([
    {
      type: "confirm",
      name: "display",
      message: "Display wallets in console?",
      initial: true,
    },
    {
      type: "confirm",
      name: "save",
      message: "Save wallets to file?",
      initial: true,
    },
  ]);

  console.log(`\nGenerating ${count} wallet(s)...`);

  const wallets: WalletData[] = [];
  for (let i = 0; i < count; i++) {
    wallets.push(generateWalletFast());
    const progress = Math.round(((i + 1) / count) * 100);
    process.stdout.write(`\rProgress: ${progress}%`);
  }

  console.log("\n");

  if (response.display) {
    wallets.forEach((wallet, index) => {
      displayWallet(wallet, index + 1);
    });
  }

  if (response.save) {
    const filename = saveWalletsToFile(wallets);
    console.log(`\n✓ Saved to: ${filename}`);
  }

  console.log();
  const continueResponse = await prompts({
    type: "confirm",
    name: "continue",
    message: "Return to main menu?",
    initial: true,
  });

  if (continueResponse.continue) {
    await mainMenu();
  } else {
    console.log("\nGoodbye!");
    process.exit(0);
  }
}

async function main() {
  await mainMenu();
}

main().catch(console.error);
