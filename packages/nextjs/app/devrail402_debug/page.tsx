"use client";

import { useState } from "react";
import { useScaffoldWriteContract } from "~~/hooks/scaffold-stark";
import { useAccount } from "~~/hooks/useAccount";
import { Address, IntegerInput } from "~~/components/scaffold-stark";

const STRK_CONTRACT = "0x04718f5a0fc34cc1af16a1cdee98ffb20c31f5cd61d6ab07201858f4287c938d";
const DEVRAIL_CONTRACT = "0x67a6dd6535ab73ea1c7728b0bf272874c284c1f8c53b31881e34528823e4c14";
const SERVICE_FEE = BigInt("1000000000000000000"); // 1 STRK

const DevRailDiagnosticsPage = () => {
  const { address: connectedAddress } = useAccount();
  const [approvalAmount, setApprovalAmount] = useState<bigint>(SERVICE_FEE * BigInt(10)); // 10 STRK for multiple uses
  const [nonce, setNonce] = useState<bigint>(BigInt(1));
  const [paymentTxHash, setPaymentTxHash] = useState<string>("");
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [isTestingAPI, setIsTestingAPI] = useState(false);
  const [fetchedNonceInfo, setFetchedNonceInfo] = useState<{
    hexNonce: string;
    bigIntNonce: string;
    timestamp: string;
  } | null>(null);

  // DevRail payment function
  const { sendAsync: payForService, isPending: isPaymentPending } = useScaffoldWriteContract({
    contractName: "DevRail402",
    functionName: "pay_for_service", 
    args: [nonce],
  });

  const fetchNonceFromApi = async () => {
    try {
      const response = await fetch('http://localhost:3006/api/get-data');
      const data = await response.json();
      
      if (response.status === 402 && data.nonce) {
        const hexNonce = data.nonce;
        const nonceValue = BigInt('0x' + hexNonce);
        setNonce(nonceValue);
        
        // Store nonce info for display
        setFetchedNonceInfo({
          hexNonce: hexNonce,
          bigIntNonce: nonceValue.toString(),
          timestamp: new Date().toLocaleTimeString()
        });
        
        return nonceValue;
      } else {
        throw new Error("Failed to get nonce from API");
      }
    } catch (error) {
      console.error("Failed to fetch nonce:", error);
      setFetchedNonceInfo(null);
      alert("❌ Failed to fetch nonce from API. Check console for details.");
      return null;
    }
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert(`✅ Copied ${label} to clipboard!`);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      alert("❌ Failed to copy to clipboard. Your browser might not support this feature.");
    }
  };

  const handlePayment = async () => {
    if (!nonce || nonce === BigInt(0)) {
      alert("Please enter a valid nonce or fetch one from the API first!");
      return;
    }

    try {
      const txHash = await payForService({ args: [nonce] });
      if (txHash) {
        setPaymentTxHash(txHash);
        alert("Payment successful! Now you can test the API access.");
      }
    } catch (error) {
      console.error("Payment failed:", error);
      alert("Payment failed! Check console for details.");
    }
  };

  const fetchNonceAndPay = async () => {
    if (!connectedAddress) {
      alert("Please connect your wallet first!");
      return;
    }

    // Step 1: Fetch nonce from API
    const fetchedNonce = await fetchNonceFromApi();
    if (!fetchedNonce) return;

    // Step 2: Make payment with fetched nonce
    try {
      const txHash = await payForService({ args: [fetchedNonce] });
      if (txHash) {
        setPaymentTxHash(txHash);
        // Don't use alert, the success will be shown in the UI
      }
    } catch (error) {
      console.error("Payment failed:", error);
      alert("❌ Payment failed! Check console for details.");
    }
  };

  const testApiAccess = async () => {
    if (!paymentTxHash) {
      alert("Please complete a payment first!");
      return;
    }

    setIsTestingAPI(true);
    try {
      // Wait a bit for transaction to be processed
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const response = await fetch('http://localhost:3006/api/get-data', {
        headers: {
          'Authorization': `Bearer ${paymentTxHash}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (response.ok) {
        setApiResponse(data);
        alert("✅ API Access Granted! Check the response below.");
      } else {
        setApiResponse({
          error: true,
          status: response.status,
          message: data.message || 'API access failed',
          details: data
        });
        alert(`❌ API Access Failed: ${response.status} - ${data.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("API test failed:", error);
      setApiResponse({
        error: true,
        message: 'Network error or API unavailable',
        details: error
      });
      alert("❌ API test failed! Check console for details.");
    } finally {
      setIsTestingAPI(false);
    }
  };

  // New function to get nonce from API first
  const getApiNonceAndPay = async () => {
    if (!connectedAddress) {
      alert("Please connect your wallet first!");
      return;
    }

    setIsTestingAPI(true);
    try {
      // Step 1: Get nonce from API (this will return 402 with nonce)
      const apiResponse = await fetch('http://localhost:3006/api/get-data');
      const apiData = await apiResponse.json();
      
      if (apiResponse.status !== 402 || !apiData.nonce) {
        throw new Error("Failed to get payment nonce from API");
      }

      alert(`Got nonce from API: ${apiData.nonce}. Now making payment...`);

      // Step 2: Convert hex nonce to BigInt and make payment
      const hexNonce = apiData.nonce;
      const nonceValue = BigInt('0x' + hexNonce);
      
      const txHash = await payForService({ args: [nonceValue] });
      
      if (txHash) {
        setPaymentTxHash(txHash);
        setNonce(nonceValue); // Update the nonce display
        
        // Step 3: Wait and test API access
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        const verifyResponse = await fetch('http://localhost:3006/api/get-data', {
          headers: {
            'Authorization': `Bearer ${txHash}`,
            'Content-Type': 'application/json'
          }
        });

        const verifyData = await verifyResponse.json();
        
        if (verifyResponse.ok) {
          setApiResponse(verifyData);
          alert("✅ Complete flow successful! Payment made and API access granted!");
        } else {
          setApiResponse({
            error: true,
            status: verifyResponse.status,
            message: verifyData.message || 'Verification failed',
            details: verifyData
          });
          alert(`❌ Payment made but verification failed: ${verifyResponse.status}`);
        }
      }
    } catch (error) {
      console.error("Complete flow failed:", error);
      setApiResponse({
        error: true,
        message: 'Complete flow failed',
        details: error
      });
      alert("❌ Complete flow failed! Check console for details.");
    } finally {
      setIsTestingAPI(false);
    }
  };

  return (
    <div className="container mx-auto px-2 sm:px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8">DevRail402 Diagnostics</h1>
        
        {!connectedAddress && (
          <div className="alert alert-error mb-8">
            <span>Please connect your wallet first!</span>
          </div>
        )}

        {/* Contract Addresses */}
        <div className="bg-base-200 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Contract Information</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <span className="font-semibold">STRK Token:</span>
              <div className="min-w-0">
                <Address address={STRK_CONTRACT} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <span className="font-semibold">DevRail402:</span>
              <div className="min-w-0">
                <Address address={DEVRAIL_CONTRACT} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <span className="font-semibold">Service Fee:</span>
              <span className="break-words">1 STRK (1000000000000000000 wei)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <span className="font-semibold">Your Address:</span>
              <div className="min-w-0">
                {connectedAddress ? <Address address={connectedAddress} /> : "Not connected"}
              </div>
            </div>
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Step 1: Check Balance & Approve */}
          <div className="bg-warning/10 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4 text-warning">Step 1: Approve STRK Spending</h3>
            
            <div className="space-y-4">
              <div className="alert alert-info">
                <div className="text-sm">
                  <p><strong>You must approve the DevRail402 contract to spend your STRK tokens.</strong></p>
                  <p>This is required for ERC20 token transfers.</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold">Manual Approval Steps:</p>
                <ol className="list-decimal list-inside space-y-1 text-sm">
                  <li>Go to <a href="/debug" className="link link-primary">Debug Contracts</a></li>
                  <li>Find contracts starting with "0x0471..." (STRK token)</li>
                  <li>Look for the "approve" function</li>
                  <li>Enter these values:
                    <div className="bg-base-300 p-2 rounded mt-1 font-mono text-xs break-all">
                      <div className="break-all">spender: {DEVRAIL_CONTRACT}</div>
                      <div className="break-all">amount: {approvalAmount.toString()}</div>
                    </div>
                  </li>
                  <li>Click "Send" to approve</li>
                </ol>
              </div>

              <div>
                <label className="label">
                  <span className="label-text">Approval Amount (wei)</span>
                </label>
                <IntegerInput
                  value={approvalAmount}
                  onChange={(value) => setApprovalAmount(BigInt(value || 0))}
                  placeholder="Amount to approve"
                />
                <div className="label">
                  <span className="label-text-alt">
                    Default: 10 STRK (for multiple payments)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Make Payment */}
          <div className="bg-success/10 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4 text-success">Step 2: Make Payment</h3>
            
            <div className="space-y-4">
              <div className="alert alert-success">
                <div className="text-sm">
                  <p><strong>After approving, you can make payments here.</strong></p>
                  <p><strong>Two payment methods:</strong></p>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li><strong>"Fetch Nonce & Pay"</strong> - Automatically gets API nonce and pays (recommended)</li>
                    <li><strong>"Pay for Service"</strong> - Uses manual nonce or fetched nonce</li>
                  </ul>
                </div>
              </div>

              <div>
                <label className="label">
                  <span className="label-text">Payment Nonce</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1">
                    <IntegerInput
                      value={nonce}
                      onChange={(value) => setNonce(BigInt(value || 0))}
                      placeholder="Enter nonce or fetch from API"
                      disabled={isPaymentPending}
                    />
                  </div>
                  <button 
                    className="btn btn-outline btn-sm whitespace-nowrap"
                    onClick={fetchNonceFromApi}
                    disabled={isPaymentPending}
                  >
                    Fetch from API
                  </button>
                </div>
                <div className="label">
                  <div className="label-text-alt text-xs space-y-1">
                    <div className="break-words">🎯 <strong>Best practice:</strong> Use "Fetch from API" button</div>
                    <div className="break-words">Or enter manually: 1, 2, 3, etc.</div>
                  </div>
                </div>
              </div>

              {/* Display fetched nonce info */}
              {fetchedNonceInfo && (
                <div className="bg-success/10 border border-success/20 rounded-lg p-4">
                  <h4 className="font-semibold text-success mb-3">✅ Nonce Fetched from API ({fetchedNonceInfo.timestamp})</h4>
                  
                  <div className="space-y-3">
                    <div className="bg-base-100 p-3 rounded">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Hex Nonce:</span>
                        <button 
                          className="btn btn-xs btn-outline"
                          onClick={() => copyToClipboard(fetchedNonceInfo.hexNonce, "Hex Nonce")}
                        >
                          Copy
                        </button>
                      </div>
                      <code className="text-xs bg-base-200 px-2 py-1 rounded block break-all">
                        {fetchedNonceInfo.hexNonce}
                      </code>
                    </div>

                    <div className="bg-base-100 p-3 rounded">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">BigInt Nonce (for contract):</span>
                        <button 
                          className="btn btn-xs btn-outline"
                          onClick={() => copyToClipboard(fetchedNonceInfo.bigIntNonce, "BigInt Nonce")}
                        >
                          Copy
                        </button>
                      </div>
                      <code className="text-xs bg-base-200 px-2 py-1 rounded block break-all">
                        {fetchedNonceInfo.bigIntNonce}
                      </code>
                    </div>

                    <div className="text-xs text-success">
                      📋 This nonce has been automatically set in the input field above and is ready for payment.
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <button 
                  className={`btn btn-success flex-1 ${isPaymentPending ? 'loading' : ''}`}
                  onClick={handlePayment}
                  disabled={isPaymentPending || !connectedAddress || !nonce || nonce === BigInt(0)}
                >
                  {isPaymentPending ? 'Processing Payment...' : 'Pay for Service (1 STRK)'}
                </button>
                
                <button 
                  className={`btn btn-primary flex-1 ${isPaymentPending ? 'loading' : ''}`}
                  onClick={fetchNonceAndPay}
                  disabled={isPaymentPending || !connectedAddress}
                >
                  {isPaymentPending ? 'Processing...' : '🚀 Fetch Nonce & Pay'}
                </button>
              </div>
              
              {paymentTxHash && (
                <div className="bg-success/10 border border-success/20 rounded-lg p-4 mt-4">
                  <h4 className="font-semibold text-success mb-3">✅ Payment Transaction Successful</h4>
                  <div className="bg-base-100 p-3 rounded">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Transaction Hash:</span>
                      <button 
                        className="btn btn-xs btn-outline"
                        onClick={() => copyToClipboard(paymentTxHash, "Transaction Hash")}
                      >
                        Copy
                      </button>
                    </div>
                    <code className="text-xs bg-base-200 px-2 py-1 rounded block break-all">
                      {paymentTxHash}
                    </code>
                  </div>
                  <div className="text-xs text-success mt-2">
                    🎉 Payment completed! You can now test API access below.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Alternative: Complete Flow */}
          <div className="bg-primary/10 rounded-lg p-6 mt-6 lg:col-span-2">
            <h3 className="text-xl font-semibold mb-4 text-primary">🚀 Complete DevRail 402 Flow</h3>
            
            <div className="space-y-4">
              <div className="alert alert-info">
                <div className="text-sm">
                  <p><strong>💡 Complete Automated Flow:</strong> This runs the entire DevRail 402 process automatically:</p>
                  <ol className="list-decimal list-inside mt-2 space-y-1">
                    <li>Get nonce from API (402 response)</li>
                    <li>Make payment with that nonce</li>
                    <li>Verify access automatically</li>
                    <li>Display API response</li>
                  </ol>
                  <p className="mt-2"><strong>vs Manual Steps:</strong> Use Step 2 above for individual control over each step.</p>
                </div>
              </div>

              <button 
                className={`btn btn-primary w-full ${isTestingAPI ? 'loading' : ''}`}
                onClick={getApiNonceAndPay}
                disabled={isTestingAPI || !connectedAddress}
              >
                {isTestingAPI ? 'Running Complete Flow...' : '🔄 Run Complete DevRail 402 Flow'}
              </button>
            </div>
          </div>

          {/* Step 3: Test API Access (for manual payments) */}
          {paymentTxHash && (
            <div className="bg-info/10 rounded-lg p-6 mt-6 lg:col-span-2">
              <h3 className="text-xl font-semibold mb-4 text-info">Step 3: Test API Access (Manual Payment)</h3>
              
              <div className="space-y-4">
                <div className="alert alert-info">
                  <div className="text-sm">
                    <p><strong>Test if your manual payment grants API access</strong></p>
                    <p>⚠️ This might fail if you didn't get the nonce from the API first.</p>
                  </div>
                </div>

                <button 
                  className={`btn btn-info w-full ${isTestingAPI ? 'loading' : ''}`}
                  onClick={testApiAccess}
                  disabled={isTestingAPI || !paymentTxHash}
                >
                  {isTestingAPI ? 'Testing API Access...' : 'Test API Access'}
                </button>
              </div>
            </div>
          )}

          {/* API Response Display */}
          {apiResponse && (
            <div className="bg-base-100 p-6 rounded-lg mt-6 lg:col-span-2">
              <h4 className="font-semibold mb-4">
                {apiResponse.error ? '❌ API Response (Error):' : '✅ API Response (Success):'}
              </h4>
              <pre className="text-xs bg-base-200 p-4 rounded overflow-x-auto">
                {JSON.stringify(apiResponse, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Quick Fix Section */}
        <div className="bg-error/10 rounded-lg p-6 mt-8">
          <h3 className="text-xl font-semibold mb-4 text-error">🚨 Quick Fix for Your Error</h3>
          
          <div className="space-y-4">
            <div className="bg-base-100 p-4 rounded">
              <h4 className="font-semibold mb-2">The "u256_sub Overflow" error means:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Your wallet doesn't have enough STRK tokens</li>
                <li>OR you haven't approved the DevRail402 contract to spend your STRK</li>
                <li>OR your approval amount is less than the service fee</li>
              </ul>
            </div>

            <div className="bg-warning/20 p-4 rounded">
              <h4 className="font-semibold mb-2">✅ Solution:</h4>
              <div className="space-y-2 text-sm">
                <p><strong>1. Get STRK tokens</strong> - Make sure you have at least 1 STRK in your wallet</p>
                <p><strong>2. Approve the contract</strong> - Follow Step 1 above to approve STRK spending</p>
                <p><strong>3. Try payment again</strong> - Use Step 2 above to make the payment</p>
              </div>
            </div>

            <div className="bg-info/20 p-4 rounded">
              <h4 className="font-semibold mb-2">📋 Copy-Paste Values:</h4>
              <div className="space-y-1 font-mono text-xs bg-base-300 p-2 rounded">
                <div><strong>STRK Contract:</strong> {STRK_CONTRACT}</div>
                <div><strong>DevRail Contract:</strong> {DEVRAIL_CONTRACT}</div>
                <div><strong>Approval Amount:</strong> 10000000000000000000</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DevRailDiagnosticsPage;