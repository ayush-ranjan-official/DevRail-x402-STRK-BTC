# ₿ Bitcoin x402 Payment System on Starknet

<h4 align="center">
  <a href="#-quick-start">Quick Start</a> |
  <a href="#-features">Features</a> |
  <a href="#-demo-interfaces">Demo</a> |
  <a href="#-architecture">Architecture</a>
</h4>

🚀 A complete **Bitcoin API monetization platform** implementing the **x402 Payment Required standard** on Starknet. Built for hackathons and production use, featuring mobile-first design, privacy modes, and comprehensive security testing.

**Built with Scaffold-Stark 2** - The ultimate toolkit for Starknet dApps with Bitcoin integration.

## 🎯 What is Bitcoin x402?

**Bitcoin x402** revolutionizes API monetization by implementing the **x402 Payment Required** HTTP standard with Bitcoin payments on Starknet. Developers can now monetize their APIs with instant Bitcoin micropayments, creating new revenue streams in the decentralized economy.

### 🌟 Key Features

- ₿ **Bitcoin-First Design**: Complete Bitcoin branding with orange UI and ₿ symbols
- 📱 **Mobile-First Experience**: QR codes for seamless mobile wallet integration  
- 🔒 **Privacy Mode**: ZK proof-of-concept for confidential API payments
- 🛡️ **Security Testing**: Comprehensive failure scenarios and anti-fraud systems
- 🚀 **Production Ready**: Built on Scaffold-Stark 2 with enterprise-grade security
- 🎯 **Multiple Interfaces**: 4 specialized UIs for different use cases

### � Revolutionary Use Cases

- **API Monetization**: Charge Bitcoin for each API call
- **Content Paywalls**: Unlock premium content with Bitcoin micropayments  
- **SaaS Billing**: Per-use billing instead of monthly subscriptions
- **IoT Payments**: Machine-to-machine Bitcoin transactions
- **Gaming APIs**: Pay-per-level or pay-per-feature game mechanics

## 🏛️ System Architecture

### Smart Contract Layer (Cairo)
- **StarknetDevRail402**: Bitcoin x402 payment processing contract
- **ERC20 Integration**: STRK tokens branded as Bitcoin units  
- **Nonce-based Security**: Prevents replay attacks and double-spending
- **OpenZeppelin Components**: Enterprise-grade security (Ownable, Pausable)

### Backend API (Express + TypeScript)
- **x402 Middleware**: Implements HTTP 402 Payment Required standard
- **Blockchain Verification**: Real-time Starknet transaction validation
- **ZK Proof Support**: Privacy-preserving payment verification
- **Security Testing**: Multiple failure scenarios for comprehensive testing

### Frontend Interfaces (Next.js 14)
1. **Auto Payment** (`/devrail402`) - Mobile-first Bitcoin payment wizard
2. **Manual Payment** (`/devrail402_debug`) - Advanced diagnostics interface  
3. **Failure Scenarios** (`/devrail402_demo`) - Security testing dashboard
4. **Contract Interface** (`/debug`) - Direct blockchain interaction

![Bitcoin x402 Architecture](./packages/nextjs/public/debug-image.png)

## 🚀 Quick Start

### Prerequisites

Before you begin, install these tools:

- [Node (>= v22)](https://nodejs.org/en/download/)
- Yarn ([v1](https://classic.yarnpkg.com/en/docs/install/) or [v2+](https://yarnpkg.com/getting-started/install))
- [Git](https://git-scm.com/downloads)

### Installation & Setup

1. **Clone and install dependencies**
```bash
git clone <your-repo-url>
cd my-dapp-example
yarn install
```

2. **Install Starknet development tools**
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.starkup.sh | sh
```

3. **Start the local blockchain** (Terminal 1)
```bash
yarn chain
```

4. **Deploy the Bitcoin x402 contract** (Terminal 2)
```bash
yarn deploy
```

5. **Start the backend API server** (Terminal 3)
```bash
cd packages/backend
npm install
npm run dev
```

6. **Start the frontend application** (Terminal 4)
```bash
yarn start
```

7. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3004
   - Bitcoin x402 Demo: http://localhost:3000/devrail402

## 📱 Demo Interfaces

### 1. Auto Payment - `/devrail402`
**Mobile-First Bitcoin Payment Wizard**
- 4-step payment flow with visual progress
- QR code generation for mobile wallets
- Privacy mode toggle with ZK proof demonstration  
- Bitcoin-themed UI with ₿ symbols and orange colors
- Real-time balance monitoring and transaction status

### 2. Manual Payment - `/devrail402_debug`  
**Advanced Diagnostics Interface**
- Manual control over each payment step
- API nonce fetching with hex/BigInt conversion
- Detailed error explanations and troubleshooting
- Copy-to-clipboard functionality for all values
- Educational best practice guidelines

### 3. Failure Scenarios - `/devrail402_demo`
**Security Testing Dashboard** 
- **No Payment Test**: HTTP 402 response demonstration
- **Invalid Transaction**: HTTP 403 for fake transactions  
- **Transaction Reuse**: HTTP 403 for already-used payments
- **Malformed Auth**: HTTP 403 for improper headers
- Interactive testing with color-coded results

### 4. Contract Interface - `/debug`
**Direct Blockchain Interaction**
- Scaffold-Stark debug interface for advanced users
- Raw contract function calls and testing
- Real-time contract state monitoring

## 🛠️ Developer Tools Installation

You can install the developer tools natively or use Dev Containers.

### Option 1: Natively install developer tools

#### 1.1 Starkup

Tool for installing all the Starknet essentials for development. [Starkup](https://github.com/software-mansion/starkup) will install the latest stable versions of:

- [Scarb](https://docs.swmansion.com/scarb/) - Cairo package manager and build toolchain
- [Starknet Foundry](https://foundry-rs.github.io/starknet-foundry/index.html) - Development toolchain for testing on Starknet
- [asdf](https://asdf-vm.com/guide/getting-started.html) - Version manager to easily switch between tool versions
- [Cairo 1.0 extension](https://marketplace.visualstudio.com/items?itemName=starkware.cairo1) for VSCode - Syntax highlighting and language support
- [Starknet Devnet](https://0xspaceshard.github.io/starknet-devnet/) - Starknet Devnet

To install `starkup`, run the following command:

```sh
curl --proto '=https' --tlsv1.2 -sSf https://sh.starkup.sh | sh
```

#### 1.2 Create your project

Open a terminal and run the following command:

```bash
npx create-stark@latest
cd my-dapp-example
yarn install
```

Now you have a new project with the basic structure.

#### 1.3 Troubleshooting

- If you run into version errors after using `starkup` or `asdf`, you can try to install the dependencies manually. Check the details below.

<details>

#### Installing with ASDF

Using ASDF, you can install the required dependencies of Scaffold Stark 2 in a single command. You can do so by doing

```bash
asdf install
```

You can refer to the guide of manual installation of asdf [here](https://asdf-vm.com/guide/getting-started.html).

#### Scarb version

To ensure the proper functioning of scaffold-stark, your `Scarb` version must be `2.12.0`. To accomplish this, first check Scarb version:

```sh
scarb --version
```

If your `Scarb` version is not `2.12.0`, you need to install it. If you already have installed `Scarb` via `starkup`, you can setup this specific version with the following command:

```sh
asdf install scarb 2.12.0 && asdf set scarb 2.12.0
```

Otherwise, you can install Scarb `2.12.0` following the [instructions](https://docs.swmansion.com/scarb/download.html#install-via-asdf).

#### Starknet Foundry version

To ensure the proper functioning of the tests on scaffold-stark, your `Starknet Foundry` version must be `0.49.0`. To accomplish this, first check your `Starknet Foundry` version:

```sh
snforge --version
```

If your `Starknet Foundry` version is not `0.49.0`, you need to install it. If you already have installed `Starknet Foundry` via `starkup`, you can setup this specific version with the following command:

```sh
asdf install starknet-foundry 0.49.0 && asdf set starknet-foundry 0.49.0
```

Otherwise, you can install Starknet Foundry `0.49.0` following the [instructions](https://foundry-rs.github.io/starknet-foundry/getting-started/installation.html#installation-via-asdf).

#### Starknet-devnet version

To ensure the proper functioning of scaffold-stark, your `starknet-devnet` version must be `0.5.1`. To accomplish this, first check your `starknet-devnet` version:

```sh
starknet-devnet --version
```

If your `starknet-devnet` version is not `0.5.1`, you need to install it.

- Install starknet-devnet `0.5.1` via `asdf` ([instructions](https://github.com/gianalarcon/asdf-starknet-devnet/blob/main/README.md)).

</details>

### Option 2. Dev Containers

#### 2.1 Install Docker Desktop

As an alternative to installing the tools locally (Scarb, Starknet Foundry, Starknet Devnet), you can use Docker, this is the recommended option for `Windows` users. Here's what you need to do:

1. Install [Docker Desktop](https://www.docker.com/get-started/)
2. Install [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)
3. Create a new project folder.

- `npx create-stark@latest`
- `cd my-dapp-example`

4. Check your project folder contains a `devcontainer.json` file. This file is used to set up the environment:

- The configuration uses the `starknetfoundation/starknet-dev:2.12.0` image.
- This includes all required tools pre-installed, such as Scarb, Starknet Foundry, Starknet Devnet and other dependencies.

#### 2.2 Getting Started with Docker Setup

To start using the Docker-based setup:

1. Open the project in **Visual Studio Code**.
2. Select **"Reopen in Container"**.
3. If you need to rebuild the container, open the Command Palette (**View -> Command Palette**) and choose:
   - **Dev Containers: Rebuild and Reopen in Container**

> Once inside the container, you can start working with all the tools and dependencies pre-configured.

Now you are ready!!!

## Compatible versions

- Starknet-devnet - 0.5.1
- Scarb - v2.12.0
- Snforge - v0.49.0
- Cairo - v2.12.0
- Rpc - v0.9.x

## 🎬 Complete Demo Flow

### For Hackathon Judges & Developers

1. **Visit Auto Payment Interface** 
   ```
   http://localhost:3000/devrail402
   ```
   - Experience the complete mobile-first Bitcoin payment flow
   - Try the privacy mode with ZK proof demonstration
   - Test QR code generation for mobile wallets

2. **Test Security Scenarios**
   ```  
   http://localhost:3000/devrail402_demo
   ```
   - Run "All Failure Tests" to see comprehensive security
   - Observe HTTP 402/403 responses for different attack vectors
   - Understand anti-fraud protection mechanisms

3. **Debug and Advanced Testing**
   ```
   http://localhost:3000/devrail402_debug  
   ```
   - Manual payment controls for detailed testing
   - Copy-paste functionality for integration testing
   - Educational explanations for each step

4. **Direct Contract Interaction**
   ```
   http://localhost:3000/debug
   ```
   - Raw blockchain interaction via Scaffold-Stark interface
   - Contract function calls and state monitoring

### Backend API Endpoints

The Express.js backend provides these key endpoints:

- `GET /api/devrail402/protected` - Returns HTTP 402 with payment details
- `POST /api/devrail402/protected` - Verifies payment and grants access  
- `GET /api/devrail402/nonce` - Generates secure payment nonces
- Multiple demo endpoints for testing different API scenarios

### Environment Setup

The project automatically creates `.env` files from `.env.example` templates. Key variables:

```bash
# Frontend (.env in packages/nextjs/)
NEXT_PUBLIC_DEVNET_PROVIDER_URL=http://localhost:5050/rpc

# Backend (.env in packages/backend/)  
RPC_URL=http://localhost:5050/rpc
PORT=3004
```

> ⚠️ **IMPORTANT**: Never commit private keys. All `.env` files are gitignored by default.

## Quickstart 2: Deploying a Smart Contract to Sepolia Testnet

<details>

1. Make sure you already cloned this repo and installed dependencies.

2. Prepare your environment variables.

Find the `packages/snfoundry/.env` file and fill the env variables related to Sepolia testnet with your own wallet account contract address and private key. Find the `packages/nextjs/.env` file and fill the env variable related to Sepolia testnet rpc url.

3. Change your default network to Sepolia testnet.

Find the `packages/nextjs/scaffold.config.ts` file and change the `targetNetworks` to `[chains.sepolia]`.

![chall-0-scaffold-config](./packages/nextjs/public/scaffold-config.png)

4. Get some testnet tokens.

You will need to get some `STRK` Sepolia tokens to deploy your contract to Sepolia testnet.

> Some popular faucets are [Starknet Faucet](https://starknet-faucet.vercel.app/) and [Blastapi Starknet Sepolia STRK](https://blastapi.io/faucets/starknet-sepolia-strk)

4. Open a terminal, deploy the sample contract to Sepolia testnet:

```bash
yarn deploy --network sepolia
```

5. On a second terminal, start your NextJS app:

```bash
yarn start
```

Visit your app on: `http://localhost:3000`. You can interact with your smart contract using the `Debug Contracts` page.

</details>

## Setup RPC specific version

<details>

To ensure the proper functioning of the scaffold-stark with Testnet or Mainnet, your RPC version must be `0.9.0`. This repository contains `.env.example` files, where we provided the default RPC URL for the Starknet Testnet: `RPC_URL_SEPOLIA=https://starknet-sepolia.public.blastapi.io/rpc/v0_9`. Let's verify this RPC version is `0.9.x` by calling a `POST` request in an API platform like `Postman` or `Insommia` . Your API endpoint should be `https://starknet-sepolia.public.blastapi.io/rpc/v0_9` and the body should be:

```json
{
  "jsonrpc": "2.0",
  "method": "starknet_specVersion",
  "id": 1
}
```

You have to paste the endpoint and body in the API platform and click on the `Send` button. If the response is `0.9.x`, then you are good to go. Otherwise, you have to get the correct RPC URL endpoint.

![rpc-version](./packages/nextjs/public/rpc-version.png)

</details>

## Network Configuration Centralization

<details>

By default, majority of the Network settings are centralized in `scaffold.config.ts`, the exception being the RPC urls which are configured from your environment variables. In the absence of the proper settings, the framework will choose a random provider for you.
In the env file also, the lines configuring the networks (devnet, sepolia or mainnet) need to be uncommented, depending on what
network you want activated for you.

**How to Change Networks:**

- Update the `targetNetworks` array in `scaffold.config.ts` (first network is the primary target)

### Required Environment Variables

Set these in your `.env` file:

- `NEXT_PUBLIC_DEVNET_PROVIDER_URL`
- `NEXT_PUBLIC_SEPOLIA_PROVIDER_URL`
- `NEXT_PUBLIC_MAINNET_PROVIDER_URL`

Configuration uses these variables with fallbacks:

```typescript
"devnet": process.env.NEXT_PUBLIC_DEVNET_PROVIDER_URL || "defaultRpcValue",
"sepolia": process.env.NEXT_PUBLIC_SEPOLIA_PROVIDER_URL || "defaultRpcValue",
"mainnet": process.env.NEXT_PUBLIC_MAINNET_PROVIDER_URL || "defaultRpcValue"
```

</details>

## 🔧 Technical Implementation

### Smart Contract Features (`your_contract.cairo`)

```cairo
#[starknet::contract]  
pub mod StarknetDevRail402 {
    // Bitcoin x402 payment processing
    fn pay_for_service(ref self: ContractState, nonce: u256);
    
    // OpenZeppelin security components
    use openzeppelin_access::ownable::OwnableComponent;
    use openzeppelin_security::pausable::PausableComponent;
    
    // Anti-replay protection  
    nonce_used: Map<u256, bool>,
}
```

### Backend API Architecture (`packages/backend/src/index.ts`)

```typescript
// x402 Payment Required middleware
app.use('/api/devrail402/protected', devRail402Middleware);

// ZK proof support for privacy mode
const isZKProof = authHeader.startsWith('zk_proof_');

// Blockchain transaction verification
const receipt = await provider.getTransactionReceipt(txHash);
```

### Frontend Integration (`packages/nextjs/`)

- **Starknet-React Hooks**: Wallet connection and transaction handling
- **Mobile-First Design**: QR codes with `qrcode.react` library  
- **Real-time Updates**: Balance monitoring and transaction status
- **Bitcoin Branding**: Orange color scheme with ₿ symbols throughout

## ⚡ CLI Commands

### Bitcoin x402 Development

| Command | Description |
|---------|-------------|
| `yarn chain` | Start local Starknet devnet |
| `yarn deploy` | Deploy Bitcoin x402 contract |
| `yarn start` | Start frontend (port 3000) |
| `cd packages/backend && npm run dev` | Start backend API (port 3004) |

### Smart Contract Development  

| Command | Description |
|---------|-------------|
| `yarn compile` | Compile Cairo contracts |
| `yarn test` | Run contract tests |
| `yarn verify` | Verify contracts with Walnut |

### Frontend Development

| Command | Description |  
|---------|-------------|
| `yarn test:nextjs` | Run frontend tests |
| `yarn format:check` | Check code formatting |
| `yarn next:lint` | Run ESLint checks |

## 🚀 Next Steps & Customization

### Extending the Bitcoin x402 System

- **Custom API Endpoints**: Add new protected endpoints in `packages/backend/src/index.ts`
- **Payment Tiers**: Implement different pricing for various API access levels  
- **Smart Contract Logic**: Extend `your_contract.cairo` with additional features
- **Frontend Themes**: Customize Bitcoin branding in `packages/nextjs/styles/`
- **Mobile Optimization**: Enhance QR codes and mobile wallet integration

### Production Deployment

1. **Testnet Deployment**: Configure for Starknet Sepolia testnet
2. **Mainnet Launch**: Deploy to Starknet mainnet with real Bitcoin units
3. **Backend Scaling**: Add Redis for session management and rate limiting
4. **CDN Integration**: Optimize frontend performance with Vercel/Netlify
5. **Monitoring**: Implement logging and analytics for API usage

### Integration Examples

```typescript
// Add custom API endpoint
app.get('/api/premium-data', devRail402Middleware, (req, res) => {
  res.json({ data: 'Premium Bitcoin API content unlocked!' });
});

// Custom payment validation
const customValidation = (txHash: string) => {
  // Your custom logic here
  return validateBitcoinPayment(txHash);
};
```

### Testing Framework

- **Contract Tests**: `yarn test` runs comprehensive Cairo contract tests
- **Frontend Tests**: `yarn test:nextjs` for React component testing  
- **API Tests**: Use Postman/Insomnia with provided collection
- **E2E Testing**: Cypress integration for full-stack testing

## 🏆 Hackathon Highlights

### Innovation Points
- **First Bitcoin x402 Implementation** on Starknet blockchain
- **Mobile-First Payment Experience** with QR code integration  
- **Privacy-Preserving Payments** using ZK proof-of-concept
- **Comprehensive Security Testing** with multiple failure scenarios
- **Production-Ready Architecture** built on Scaffold-Stark 2

### Business Impact
- **New Revenue Streams** for API developers through Bitcoin micropayments
- **Reduced Friction** compared to traditional subscription models  
- **Global Accessibility** with blockchain-based payments
- **Developer-Friendly** integration with existing APIs
- **Future-Proof Design** supporting advanced privacy features

### Technical Excellence  
- **Full-Stack Implementation** from smart contracts to mobile UX
- **Enterprise Security** with OpenZeppelin components and anti-fraud systems
- **Scalable Backend** with Express.js and TypeScript
- **Modern Frontend** using Next.js 14 and Tailwind CSS
- **Comprehensive Testing** across all system components

## 🌐 Resources & Documentation

### Bitcoin x402 Resources
- **Live Demo**: Start the app and visit `/devrail402` for the complete experience
- **API Documentation**: Check `/api/devrail402/` endpoints for integration examples
- **Smart Contract**: Review `packages/snfoundry/contracts/src/your_contract.cairo`
- **Frontend Code**: Explore `packages/nextjs/app/devrail402*/` for UI implementation

### Scaffold-Stark Documentation
- [Official Docs](https://docs.scaffoldstark.com/) - Complete Scaffold-Stark guide
- [Website](https://scaffoldstark.com) - Features and community resources
- [Contributing](https://github.com/Scaffold-Stark/scaffold-stark-2/blob/main/CONTRIBUTING.md) - How to contribute

### Support & Community
- **Issues**: Open GitHub issues for bugs or feature requests
- **Discussions**: Join community discussions for implementation questions  
- **Hackathon**: Perfect for demonstrating blockchain innovation and business value

---

**Built with ❤️ using Scaffold-Stark 2 | Powered by ₿ Bitcoin x402 Payments on Starknet**
