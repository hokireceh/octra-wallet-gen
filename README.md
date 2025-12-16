# Octra Wallet Generator - CLI

Command-line tool for generating Octra network wallets with Ed25519 keypairs and BIP39 mnemonic phrases.

## 🚀 Quick Start

### Installation

#### Option 1: From Source (Recommended)
```bash
git clone https://github.com/hokireceh/octra-wallet-gen.git
cd octra-wallet-gen
bun install
npm start
```

#### Option 2: Download Pre-built Executable
Download the compiled binary from [releases](https://github.com/hokireceh/octra-wallet-gen/releases) and run:
```bash
./wallet-generator
```

#### Option 3: Build Locally
```bash
git clone https://github.com/hokireceh/octra-wallet-gen.git
cd octra-wallet-gen
bun install
npm run build
./wallet-generator
```

## 📖 Usage

### Start the Interactive Menu
```bash
npm start
# or
bun run src/cli.ts
```

### Menu Options
1. **Generate Wallet(s)** - Enter how many wallets to create (1-100)
2. **Display in Console** - View all generated wallets
3. **Save to File** - Save wallets to a single .txt file

### Example Workflow
```
1. Select "Generate Wallet(s)"
2. Enter number of wallets: 5
3. Choose to display in console: Yes
4. Choose to save to file: Yes
5. Wallets saved to: octra_wallets_1765903327.txt
```

## ✨ Features

- ✅ Generate 1-100 wallets at once
- ✅ Interactive menu interface
- ✅ Real-time progress indicator
- ✅ Save all wallets to single file
- ✅ Ed25519 cryptography (industry standard)
- ✅ BIP39 mnemonic phrases (12 words)
- ✅ Display wallets in console
- ✅ Standalone executable (no dependencies needed)

## 📁 Output Format

Generated wallets are saved to a `.txt` file with the format:
```
OCTRA WALLETS
==================================================

SECURITY WARNING: KEEP THIS FILE SECURE AND NEVER SHARE YOUR PRIVATE KEYS!

Generated: 2024-12-16 16:54:10
Total Wallets: 5
Address Format: oct + Base58(SHA256(pubkey))
Signature Algorithm: Ed25519

==================================================

WALLET 1
--------------------------------------------------
Address: octabc123...
Mnemonic: word1 word2 word3 ... word12
Private Key (B64): base64encodedkey...
Public Key (B64): base64encodedkey...

WALLET 2
...
```

## 🛠 Requirements

- **Bun** 1.0+ (runtime)
- Node.js 18+ (alternative runtime)

## 💻 Tech Stack

- **Runtime**: Bun v1.2+
- **Language**: TypeScript 5.3+
- **Crypto**: tweetnacl (Ed25519), bip39 (mnemonics)
- **CLI**: prompts (interactive menus)

## 🔧 Development

### Install Dependencies
```bash
bun install
```

### Run in Watch Mode
```bash
npm run dev
```

### Build Standalone Executable
```bash
npm run build
# Output: wallet-generator
```

## 📋 Project Structure

```
octra-wallet-gen/
├── src/
│   └── cli.ts              # CLI application
├── package.json            # Dependencies & scripts
├── bun.lock               # Dependency lock file
└── README.md              # This file
```

## ⚠️ Security Warning

- **Keep private keys secure** - Never share or upload wallet files online
- **Store offline** - Save generated wallets on secure, offline storage
- **Backup mnemonic** - Write down mnemonic phrases in a safe place
- **Use trusted source** - Only use this tool from the official GitHub repository

## 💝 Support This Project

If this project is helpful to you, consider supporting its development:

### 💰 Donate Crypto

**EVM Chains** (Ethereum, Polygon, BSC, etc.):
```
0xaFf68fFd9B57720018ea1e34b7B37637C022FACe
```

**TON Network**:
```
UQAN1eZ0Myj6JZ5nKREDKJjPJiZgRivPFwHpS19vuCa5CXy2
```

Every contribution helps support ongoing development. Thank you! 🙏

## 📄 License

MIT - See [LICENSE](LICENSE) file for details

## 🔗 Resources

- [Octra Network](https://octra.org)
- [Ed25519 Cryptography](https://en.wikipedia.org/wiki/EdDSA#Ed25519)
- [BIP39 Standard](https://github.com/trezor/python-mnemonic)
- [Base58 Encoding](https://en.wikipedia.org/wiki/Binary-to-text_encoding#Base58)

---

**Questions?** Open an issue on [GitHub Issues](https://github.com/hokireceh/octra-wallet-gen/issues)
