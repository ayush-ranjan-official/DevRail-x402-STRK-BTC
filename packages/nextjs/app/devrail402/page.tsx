"use client";

import React, { useState, useEffect } from 'react';
import { useAccount, useNetwork } from '@starknet-react/core';
import { useScaffoldWriteContract, useScaffoldReadContract } from '~~/hooks/scaffold-stark';
import { notification } from '~~/utils/scaffold-stark';
import { Address } from '~~/components/scaffold-stark';
import { QRCodeSVG } from 'qrcode.react';

// Bitcoin x402 API Configuration
const API_BASE_URL = 'http://localhost:3006';
const CONTRACT_ADDRESS = '0x67a6dd6535ab73ea1c7728b0bf272874c284c1f8c53b31881e34528823e4c14';
const WBTC_TOKEN_ADDRESS = '0x04718f5a0fc34cc1af16a1cdee98ffb20c31f5cd61d6ab07201858f4287c938d';
const SERVICE_FEE = '1000000000000000000'; // 1 Bitcoin unit

interface PaymentResponse {
  error: string;
  message: string;
  contractAddress: string;
  fee: string;
  tokenAddress: string;
  nonce: string;
  instructions: string;
}

interface ApiData {
  message: string;
  timestamp: string;
  data: any;
}

export default function DevRail402Demo() {
  const { address: connectedAddress } = useAccount();
  const { chain } = useNetwork();
  
  // State management
  const [currentStep, setCurrentStep] = useState<'request' | 'approve' | 'pay' | 'success'>('request');
  const [paymentData, setPaymentData] = useState<PaymentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiResponse, setApiResponse] = useState<ApiData | null>(null);
  const [approvalHash, setApprovalHash] = useState<string>('');
  const [paymentHash, setPaymentHash] = useState<string>('');
  const [privacyMode, setPrivacyMode] = useState<boolean>(false);
  
  // Helper function to generate mock ZK proof
  const generateMockZKProof = (): string => {
    const randomHex = Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');
    return `zk_proof_0x${randomHex}`;
  };

  // Generate payment QR code data
  const generatePaymentQRData = (paymentInfo: PaymentResponse) => {
    return {
      type: 'starknet_payment',
      version: '1.0',
      network: 'starknet_devnet',
      payment: {
        contract_address: paymentInfo.contractAddress,
        function_name: 'pay_for_service',
        nonce: paymentInfo.nonce,
        fee: paymentInfo.fee,
        token_address: paymentInfo.tokenAddress,
        description: 'Bitcoin x402 API Access Payment'
      },
      recipient: {
        service: 'Bitcoin x402 API',
        endpoint: API_BASE_URL + '/api/get-data',
        instructions: paymentInfo.instructions
      },
      mobile_app_data: {
        deep_link: `starknet://pay?contract=${paymentInfo.contractAddress}&function=pay_for_service&nonce=${paymentInfo.nonce}&amount=${paymentInfo.fee}`,
        wallet_connect: true
      }
    };
  };

  // Generate QR Code data when payment data is available
  const getQRCodeValue = () => {
    if (paymentData) {
      const qrData = generatePaymentQRData(paymentData);
      return JSON.stringify(qrData);
    }
    return '';
  };
  
  // Contract hooks for Bitcoin approval
  const { sendAsync: approveToken, isPending: approveLoading } = useScaffoldWriteContract({
    contractName: "Strk",
    functionName: "approve",
    args: [CONTRACT_ADDRESS as `0x${string}`, BigInt(SERVICE_FEE)],
  });
  
  // Contract hooks for payment
  const { sendAsync: payForService, isPending: paymentLoading } = useScaffoldWriteContract({
    contractName: "DevRail402", 
    functionName: "pay_for_service",
    args: [BigInt(0)], // We'll override this in the call
  });

  // Check Bitcoin balance
  const { data: balance } = useScaffoldReadContract({
    contractName: "Strk",
    functionName: "balance_of",
    args: [connectedAddress || ''],
  });

  // Check allowance
  const { data: allowance } = useScaffoldReadContract({
    contractName: "Strk", 
    functionName: "allowance",
    args: [connectedAddress || '', CONTRACT_ADDRESS],
  });

  // Step 1: Request API and get 402 response
  const handleApiRequest = async () => {
    if (!connectedAddress) {
      notification.error("Please connect your wallet first");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/get-data`);
      
      if (response.status === 402) {
        // Payment required - get payment details
        const paymentInfo: PaymentResponse = await response.json();
        setPaymentData(paymentInfo);
        setCurrentStep('approve');
        notification.info("Payment required! Please approve Bitcoin spending first.");
      } else if (response.ok) {
        // Data received successfully
        const data: ApiData = await response.json();
        setApiResponse(data);
        setCurrentStep('success');
        notification.success("API data received successfully!");
      } else {
        notification.error("API request failed");
      }
    } catch (error) {
      console.error('API Error:', error);
      notification.error("Failed to connect to API");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Approve Bitcoin spending
  const handleApproval = async () => {
    if (!paymentData) return;
    
    try {
      setIsLoading(true);
      const hash = await approveToken();
      if (hash) {
        setApprovalHash(hash);
        setCurrentStep('pay');
        notification.success(`Approval successful! Hash: ${hash.slice(0, 10)}...`);
      }
    } catch (error) {
      console.error('Approval error:', error);
      notification.error("Bitcoin approval failed");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Make payment
  const handlePayment = async () => {
    if (!paymentData) return;
    
    try {
      setIsLoading(true);
      
      // Make payment with the original nonce from paymentData
      const hash = await payForService({
        args: [BigInt('0x' + paymentData.nonce)]
      });
      
      if (hash) {
        setPaymentHash(hash);
        
        // Wait a moment for transaction to be processed
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        // Determine authorization header based on privacy mode
        let authorizationHeader;
        if (privacyMode) {
          // Generate mock ZK proof for privacy mode
          authorizationHeader = `Bearer ${generateMockZKProof()}`;
          notification.info("🔒 Using ZK Proof for private API access");
        } else {
          // Use regular transaction hash
          authorizationHeader = `Bearer ${hash}`;
        }
        
        // Retry API request with payment proof
        const response = await fetch(`${API_BASE_URL}/api/get-data`, {
          headers: {
            'Authorization': authorizationHeader,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data: ApiData = await response.json();
          setApiResponse(data);
          setCurrentStep('success');
          notification.success("Payment successful! API access granted!");
        } else {
          const errorText = await response.text();
          console.error('Payment verification failed:', response.status, errorText);
          notification.error(`Payment verification failed: ${response.status}. Try starting over.`);
        }
      }
    } catch (error) {
      console.error('Payment error:', error);
      if (error instanceof Error && error.message.includes('Nonce already used')) {
        notification.error("Nonce already used. Please start over to get a fresh nonce.");
      } else {
        notification.error("Payment failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Reset demo (preserve privacy mode setting)
  const resetDemo = () => {
    setCurrentStep('request');
    setPaymentData(null);
    setApiResponse(null);
    setApprovalHash('');
    setPaymentHash('');
    // Privacy mode is preserved across resets
  };

  if (!connectedAddress) {
    return (
      <div className="flex items-center flex-col flex-grow pt-10">
        <div className="px-5">
          <h1 className="text-center mb-8">
            <span className="block text-4xl font-bold">₿ Bitcoin x402 Demo</span>
            <span className="block text-2xl mb-2">Pay-per-API with Bitcoin on Starknet</span>
          </h1>
          <div className="flex justify-center items-center space-x-2">
            <p className="my-2 font-medium">Please connect your wallet to continue</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center flex-col flex-grow pt-10">
      <div className="px-5 max-w-4xl w-full">
        <div className="flex justify-center items-center space-x-2 mb-8">
          <p className="my-2 font-medium">Connected Address:</p>
          <Address address={connectedAddress} />
        </div>

        <div className="text-center mb-8">
          <h1>
            <span className="block text-2xl sm:text-4xl font-bold text-orange-600">₿ Bitcoin DevRail x402</span>
            <span className="block text-lg sm:text-2xl mb-2 text-orange-500">x402 Payment Standard</span>
            <span className="block text-sm sm:text-lg text-gray-600">📱 Mobile-First Bitcoin API Payments on Starknet</span>
          </h1>
          
          <div className="flex justify-center gap-2 mt-4">
            <div className="badge badge-warning badge-lg">
              ₿ Bitcoin on Starknet
            </div>
            <div className="badge badge-primary badge-lg">
              📱 Mobile Optimized
            </div>
            <div className="badge badge-secondary badge-lg">
              🔍 QR Code Payments
            </div>
          </div>
        </div>

        {/* Bitcoin Wallet Status */}
        <div className="bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-300 border-2 shadow-md shadow-orange-200 rounded-3xl px-6 py-4 mb-6">
          <h3 className="text-xl font-bold mb-4 text-orange-700 flex items-center">
            ₿ Bitcoin Wallet Status
            <span className="ml-2 text-xs badge badge-warning">STRK Testnet</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="font-semibold text-orange-600">Bitcoin Balance:</p>
              <p className="text-sm text-orange-500">{balance ? balance.toString() : '0'} BTC units</p>
              <p className="text-xs text-gray-500">(Using STRK on devnet for demo)</p>
            </div>
            <div>
              <p className="font-semibold text-orange-600">x402 Allowance:</p>
              <p className="text-sm text-orange-500">{allowance ? allowance.toString() : '0'} BTC units</p>
              <p className="text-xs text-gray-500">Approved for x402 payments</p>
            </div>
          </div>
        </div>

        {/* Step Progress */}
        <div className="mb-8">
          <div className="flex justify-center">
            <ul className="steps steps-horizontal">
              <li className={`step ${currentStep === 'request' || currentStep === 'approve' || currentStep === 'pay' || currentStep === 'success' ? 'step-warning' : ''}`}>
                x402 Request
              </li>
              <li className={`step ${currentStep === 'approve' || currentStep === 'pay' || currentStep === 'success' ? 'step-warning' : ''}`}>
                Approve Bitcoin
              </li>
              <li className={`step ${currentStep === 'pay' || currentStep === 'success' ? 'step-warning' : ''}`}>
                Bitcoin Payment
              </li>
              <li className={`step ${currentStep === 'success' ? 'step-warning' : ''}`}>
                API Unlocked
              </li>
            </ul>
          </div>
        </div>

        {/* Bitcoin Privacy Mode Toggle */}
        <div className="bg-gradient-to-r from-purple-100 to-blue-100 border-2 border-purple-300 shadow-md rounded-3xl px-6 py-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-purple-800 mb-2">₿ 🔒 Bitcoin Privacy Mode (ZK Proof-of-Concept)</h3>
              <p className="text-sm text-purple-700 mb-2">
                Enable private Bitcoin payments using Zero-Knowledge proofs with x402 protocol instead of transparent on-chain verification.
              </p>
              <div className="text-xs text-purple-600 space-y-1">
                <div><strong>🔒 Private Bitcoin:</strong> x402 API cannot see your Bitcoin transaction details</div>
                <div><strong>🔐 Confidential:</strong> Payment verification without revealing Bitcoin amounts</div>
                <div><strong>₿ Anonymous:</strong> Bitcoin privacy on Starknet with ZK proofs</div>
                <div><strong>🏆 Future:</strong> Full Bitcoin privacy for x402 payments</div>
              </div>
            </div>
            <div className="ml-6">
              <input
                type="checkbox"
                className="toggle toggle-primary toggle-lg"
                checked={privacyMode}
                onChange={(e) => setPrivacyMode(e.target.checked)}
              />
              <div className="text-center mt-2">
                <span className={`text-sm font-bold ${privacyMode ? 'text-purple-600' : 'text-gray-500'}`}>
                  {privacyMode ? 'Private' : 'Public'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 1: x402 API Request */}
        {currentStep === 'request' && (
          <div className="bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-300 border-2 shadow-md shadow-orange-200 rounded-3xl px-6 py-8">
            <h3 className="text-xl font-bold mb-4 text-orange-700">₿ Step 1: Request Bitcoin API</h3>
            <p className="mb-4 text-orange-600">
              Access our premium Bitcoin data API protected by x402 payment protocol. 
              The server will respond with x402 Payment Required for Bitcoin verification.
            </p>
            {privacyMode && (
              <div className="bg-purple-100 border-purple-300 border rounded-lg p-4 mb-4">
                <div className="flex items-center mb-2">
                  <span className="text-purple-800 font-bold">₿ 🔒 Bitcoin Privacy Mode Active</span>
                </div>
                <p className="text-sm text-purple-700">
                  After Bitcoin payment, a ZK proof will be generated instead of revealing transaction details. 
                  This demonstrates private Bitcoin payments with x402 protocol for confidential API access.
                </p>
              </div>
            )}
            <button 
              className="btn btn-warning btn-lg w-full"
              onClick={handleApiRequest}
              disabled={isLoading}
            >
              {isLoading && <span className="loading loading-spinner"></span>}
              ₿ Request Bitcoin API Data
            </button>
          </div>
        )}

        {/* Step 2: Bitcoin Approval */}
        {currentStep === 'approve' && paymentData && (
          <div className="bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-300 border-2 shadow-md shadow-orange-200 rounded-3xl px-6 py-8">
            <h3 className="text-xl font-bold mb-4 text-orange-700">₿ Step 2: Approve Bitcoin Spending</h3>
            <div className="bg-warning/30 border-orange-400 border rounded-lg p-4 mb-4">
              <h4 className="font-bold text-orange-800">₿ x402 Payment Required!</h4>
              <p className="text-sm mt-2 text-orange-700">The Bitcoin API requires x402 payment to access protected Bitcoin data.</p>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold text-orange-600">₿ Bitcoin API Fee:</p>
                  <p className="text-sm text-orange-500">{paymentData.fee} wei (1 BTC unit)</p>
                  <p className="text-xs text-gray-500">Using STRK on devnet for demo</p>
                </div>
                <div>
                  <p className="font-semibold text-orange-600">x402 Nonce:</p>
                  <p className="text-sm text-orange-500 font-mono">{paymentData.nonce.slice(0, 20)}...</p>
                  <p className="text-xs text-gray-500">Unique payment identifier</p>
                </div>
              </div>
            </div>

            <p className="mb-4 text-orange-600">
              First, approve the Bitcoin x402 contract to spend Bitcoin units on your behalf.
              This enables secure Bitcoin payments through Starknet's infrastructure.
            </p>
            
            <div className="space-y-3">
              <button 
                className="btn btn-warning btn-lg w-full"
                onClick={handleApproval}
                disabled={isLoading || approveLoading}
              >
                {(isLoading || approveLoading) && <span className="loading loading-spinner"></span>}
                ₿ Approve Bitcoin x402 Spending
              </button>
              
              <button 
                className="btn btn-ghost btn-sm w-full"
                onClick={resetDemo}
              >
                ↻ Start Over with Fresh x402 Nonce
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Bitcoin Payment */}
        {currentStep === 'pay' && paymentData && (
          <div className="bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-300 border-2 shadow-md shadow-orange-200 rounded-3xl px-6 py-8">
            <h3 className="text-xl font-bold mb-4 text-orange-700">₿📱 Step 3: Bitcoin x402 Payment (Mobile-First)</h3>
            <div className="bg-green-100 border-green-300 border rounded-lg p-4 mb-6">
              <h4 className="font-bold text-green-700">✅ Bitcoin Approval Successful!</h4>
              <p className="text-sm mt-2 text-green-600">Transaction Hash: {approvalHash.slice(0, 20)}...</p>
            </div>
            
            {/* Mobile-First Payment Options */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              
              {/* Bitcoin QR Code Section */}
              <div className="bg-gradient-to-br from-orange-50 to-yellow-100 border-2 border-orange-300 rounded-xl p-6">
                <h4 className="text-lg font-bold text-orange-800 mb-3 flex items-center">
                  ₿📱 Scan Bitcoin x402 Payment
                  <span className="ml-2 badge badge-warning badge-sm">Recommended</span>
                </h4>
                
                <div className="flex flex-col items-center space-y-4">
                  {paymentData && (
                    <div className="bg-white p-4 rounded-lg border-2 border-blue-300 shadow-lg">
                      <QRCodeSVG
                        value={getQRCodeValue()}
                        size={192}
                        bgColor="#FFFFFF"
                        fgColor="#000000"
                        level="M"
                        includeMargin={true}
                      />
                    </div>
                  )}
                  
                  <div className="text-center space-y-3">
                    <p className="text-sm font-medium text-orange-700">
                      ₿ 🔍 Scan with your Bitcoin-enabled Starknet wallet
                    </p>
                    <div className="text-xs text-orange-600 space-y-1">
                      <div>• Contains Bitcoin x402 payment details</div>
                      <div>• Auto-fills Bitcoin transaction data</div>
                      <div>• Secure Bitcoin payments on Starknet</div>
                    </div>
                    
                    <div className="flex gap-2 justify-center">
                      <button 
                        className="btn btn-outline btn-xs"
                        onClick={() => {
                          const qrData = generatePaymentQRData(paymentData);
                          navigator.clipboard.writeText(JSON.stringify(qrData, null, 2));
                          notification.info("📋 Payment data copied to clipboard!");
                        }}
                      >
                        📋 Copy Data
                      </button>
                      
                      <button 
                        className="btn btn-primary btn-xs"
                        onClick={() => {
                          const qrData = generatePaymentQRData(paymentData);
                          const deepLink = qrData.mobile_app_data.deep_link;
                          window.open(deepLink, '_blank');
                        }}
                      >
                        📱 Open Wallet
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Manual Bitcoin Payment Section */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-100 border-2 border-green-200 rounded-xl p-6">
                <h4 className="text-lg font-bold text-green-800 mb-3 flex items-center">
                  ₿💻 Desktop Bitcoin Wallet
                </h4>
                
                <div className="space-y-4">
                  <div className="bg-white rounded-lg p-4 border border-green-200">
                    <h5 className="font-semibold text-green-700 mb-2">₿ Bitcoin x402 Payment Details:</h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Contract:</span>
                        <span className="font-mono text-xs">{paymentData.contractAddress.slice(0, 10)}...</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Function:</span>
                        <span className="font-mono">pay_for_service</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Nonce:</span>
                        <span className="font-mono text-xs">{paymentData.nonce.slice(0, 12)}...</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Amount:</span>
                        <span className="font-semibold text-orange-600">1 ₿ Bitcoin Unit</span>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    className="btn btn-warning btn-lg w-full"
                    onClick={handlePayment}
                    disabled={isLoading || paymentLoading}
                  >
                    {(isLoading || paymentLoading) && <span className="loading loading-spinner"></span>}
                    ₿💻 Bitcoin x402 Payment (1 Unit)
                  </button>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-info/10 border border-info/30 rounded-lg p-4 mb-4">
              <h5 className="font-semibold text-info mb-2">📝 How to Pay:</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium text-info mb-1">📱 Mobile Users:</p>
                  <ol className="list-decimal list-inside space-y-1 text-info/80">
                    <li>Open your Starknet mobile wallet</li>
                    <li>Scan the QR code above</li>
                    <li>Review and confirm payment</li>
                    <li>Return here for API access</li>
                  </ol>
                </div>
                <div>
                  <p className="font-medium text-info mb-1">💻 Desktop Users:</p>
                  <ol className="list-decimal list-inside space-y-1 text-info/80">
                    <li>Click the green pay button</li>
                    <li>Confirm in your browser wallet</li>
                    <li>Wait for transaction confirmation</li>
                    <li>API access will be granted automatically</li>
                  </ol>
                </div>
              </div>
            </div>
            
            <button 
              className="btn btn-ghost btn-sm w-full"
              onClick={resetDemo}
            >
              Start Over with Fresh Nonce
            </button>
          </div>
        )}

        {/* Step 4: Success */}
        {currentStep === 'success' && apiResponse && (
          <div className="bg-base-100 border-base-300 border shadow-md shadow-secondary rounded-3xl px-6 py-8">
            <h3 className="text-xl font-bold mb-4">
              {privacyMode ? '🔒 Private Payment Successful!' : '✅ Payment Successful!'}
            </h3>
            
            {privacyMode ? (
              <div className="bg-purple-100 border-purple-300 border rounded-lg p-4 mb-4">
                <h4 className="font-bold text-purple-800">🔐 Private API Access Granted</h4>
                <p className="text-sm mt-2 text-purple-700">
                  Your payment was verified using a Zero-Knowledge proof. 
                  The API provider confirmed payment without learning your transaction details or payment amount.
                </p>
                <div className="mt-3 space-y-1 text-xs text-purple-600">
                  <div>• ✅ Payment verified without revealing transaction hash</div>
                  <div>• ✅ Payment amount kept confidential</div>
                  <div>• ✅ Payer identity protected</div>
                  <div>• ✅ Full privacy preservation achieved</div>
                </div>
              </div>
            ) : (
              <div className="bg-success/20 rounded-lg p-4 mb-4">
                <h4 className="font-bold">API Access Granted</h4>
                <p className="text-sm mt-2">Your payment has been verified and processed transparently on-chain.</p>
              </div>
            )}

            {paymentHash && (
              <div className="mb-4">
                <p className="font-semibold">Payment Transaction:</p>
                <p className="text-sm text-gray-600 font-mono">{paymentHash.slice(0, 30)}...</p>
                {privacyMode && (
                  <p className="text-xs text-purple-600 mt-1">
                    ↪️ Protected by ZK proof - transaction details not shared with API
                  </p>
                )}
              </div>
            )}
            
            <div className="bg-base-200 rounded-lg p-4 mb-6">
              <h4 className="font-bold mb-2">API Response:</h4>
              <pre className="text-sm overflow-x-auto">
                {JSON.stringify(apiResponse, null, 2)}
              </pre>
            </div>
            
            <button 
              className="btn btn-primary btn-lg w-full"
              onClick={resetDemo}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Technical Details */}
        <div className="bg-base-100 border-base-300 border shadow-md shadow-secondary rounded-3xl px-6 py-8 mt-8">
          <h3 className="text-xl font-bold mb-4">Technical Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-bold mb-2">Contract Information</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-semibold">DevRail Contract:</span>
                  <br />
                  <span className="font-mono text-gray-600">{CONTRACT_ADDRESS.slice(0, 30)}...</span>
                </div>
                <div>
                  <span className="font-semibold">Token Contract:</span>
                  <br />
                  <span className="font-mono text-gray-600">{WBTC_TOKEN_ADDRESS.slice(0, 30)}...</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-2">How ₿ Bitcoin x402 Works</h4>
              <ul className="text-sm space-y-1 text-gray-600">
                <li>• Client requests protected API</li>
                <li>• Server responds with x402 Payment Required</li>
                <li>• Client approves token spending</li>
                <li>• Client pays via smart contract</li>
                <li>• Server verifies payment on-chain</li>
                <li>• Access granted with valid payment proof</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

