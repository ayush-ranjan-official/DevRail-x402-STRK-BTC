'use client';

import { useState, useEffect } from 'react';
import { notification } from '~~/utils/scaffold-stark';

const API_BASE_URL = 'http://localhost:3006';

interface DemoScenario {
  id: string;
  title: string;
  description: string;
  endpoint: string;
  expectedResult: '402' | '403' | '200';
  testType: 'no-auth' | 'invalid-tx' | 'old-tx' | 'insufficient-payment';
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'no-payment',
    title: '🚫 No Payment Attempt',
    description: 'Accessing protected API without any payment or authorization header',
    endpoint: '/api/demo/premium-content',
    expectedResult: '402',
    testType: 'no-auth'
  },
  {
    id: 'invalid-tx-hash',
    title: '❌ Invalid Transaction Hash',
    description: 'Using a fake or non-existent transaction hash',
    endpoint: '/api/demo/analytics',
    expectedResult: '403',
    testType: 'invalid-tx'
  },
  {
    id: 'old-transaction',
    title: '⏰ Transaction Verification',
    description: 'Enter any transaction hash to test blockchain verification. Non-existent transactions show "Transaction Not Found", valid transactions show "Invalid Nonce" (if nonce doesn\'t match).',
    endpoint: '/api/demo/enterprise-data',
    expectedResult: '403',
    testType: 'old-tx'
  },
  {
    id: 'malformed-auth',
    title: '🔧 Malformed Authorization',
    description: 'Using improperly formatted authorization header',
    endpoint: '/api/get-data',
    expectedResult: '403',
    testType: 'invalid-tx'
  }
];

interface TestResult {
  scenario: string;
  status: number;
  response: any;
  timestamp: string;
  success: boolean;
}

export default function DevRail402Demo() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [oldTxHash, setOldTxHash] = useState<string>('');
  const [showTxInput, setShowTxInput] = useState<{ [key: string]: boolean }>({});



  const runScenarioTest = async (scenario: DemoScenario, customTxHash?: string) => {
    setIsLoading(scenario.id);
    
    try {
      let headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      // Set up authorization header based on test type
      switch (scenario.testType) {
        case 'no-auth':
          // No authorization header
          break;
          
        case 'invalid-tx':
          if (scenario.id === 'malformed-auth') {
            headers['Authorization'] = 'InvalidFormat123'; // Missing "Bearer "
          } else {
            headers['Authorization'] = 'Bearer 0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef';
          }
          break;
          
        case 'old-tx':
          if (customTxHash && customTxHash.trim()) {
            headers['Authorization'] = `Bearer ${customTxHash.trim()}`;
          } else {
            headers['Authorization'] = 'Bearer 0xsample_old_transaction_hash_that_was_already_used';
          }
          break;
      }

      const response = await fetch(`${API_BASE_URL}${scenario.endpoint}`, {
        headers
      });

      const responseData = await response.json();
      
      const result: TestResult = {
        scenario: scenario.title,
        status: response.status,
        response: responseData,
        timestamp: new Date().toLocaleTimeString(),
        success: response.status.toString() === scenario.expectedResult
      };

      setResults(prev => [result, ...prev]);
      
      if (result.success) {
        notification.success(`✅ ${scenario.title}: Got expected ${scenario.expectedResult} status`);
      } else {
        notification.info(`ℹ️ ${scenario.title}: Got ${response.status}, expected ${scenario.expectedResult}`);
      }

    } catch (error) {
      console.error('Test error:', error);
      const result: TestResult = {
        scenario: scenario.title,
        status: 0,
        response: { error: 'Network error or connection failed' },
        timestamp: new Date().toLocaleTimeString(),
        success: false
      };
      
      setResults(prev => [result, ...prev]);
      notification.error(`❌ ${scenario.title}: Network error`);
    } finally {
      setIsLoading(null);
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  const runAllTests = async () => {
    clearResults();
    for (const scenario of DEMO_SCENARIOS) {
      await runScenarioTest(scenario);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait between tests
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          DevRail 402 Demo Interface
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
          Comprehensive demonstration of HTTP 402 Payment Required API protection scenarios
        </p>
        
        {/* Control Panel */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
            <button
              onClick={runAllTests}
              disabled={isLoading !== null}
              className="px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
            >
              {isLoading ? 'Running Tests...' : 'Run All Demo Scenarios'}
            </button>
            
            <button
              onClick={clearResults}
              className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
            >
              Clear Results
            </button>
          </div>
        </div>
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {DEMO_SCENARIOS.map((scenario) => (
          <div key={scenario.id} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-2">{scenario.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{scenario.description}</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded">
                    {scenario.endpoint}
                  </span>
                  <span className={`px-2 py-1 rounded ${
                    scenario.expectedResult === '200' ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' :
                    scenario.expectedResult === '402' ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200' :
                    'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                  }`}>
                    Expected: {scenario.expectedResult}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {scenario.testType === 'old-tx' && (
                  <input
                    type="text"
                    value={oldTxHash}
                    onChange={(e) => setOldTxHash(e.target.value)}
                    placeholder="Enter transaction hash to test reuse detection"
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                )}
                <button
                  onClick={() => runScenarioTest(scenario, scenario.testType === 'old-tx' ? oldTxHash : undefined)}
                  disabled={isLoading === scenario.id}
                  className="px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {isLoading === scenario.id ? 'Testing...' : 'Test'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Results Section */}
      {results.length > 0 && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold mb-4">Test Results</h2>
          <div className="space-y-4">
            {results.map((result, index) => (
              <div key={index} className={`p-4 rounded-lg border-l-4 ${
                result.success 
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                  : 'border-red-500 bg-red-50 dark:bg-red-900/20'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium">{result.scenario}</h3>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      result.status === 200 ? 'bg-green-100 text-green-800' :
                      result.status === 402 ? 'bg-yellow-100 text-yellow-800' :
                      result.status === 403 ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      Status: {result.status}
                    </span>
                    <span className="text-xs text-gray-500">{result.timestamp}</span>
                  </div>
                </div>
                <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded text-xs font-mono overflow-x-auto">
                  <pre>{JSON.stringify(result.response, null, 2)}</pre>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Information Panel */}
      <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-3 text-blue-800 dark:text-blue-200">💡 Demo Instructions</h3>
        <div className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
          <p><strong>1. No Payment:</strong> Shows HTTP 402 with payment instructions</p>
          <p><strong>2. Invalid Transaction:</strong> Shows HTTP 403 for fake transaction hashes</p>
          <p><strong>3. Transaction Verification:</strong> Enter any transaction hash to test blockchain verification. The system automatically checks if transactions exist on-chain and validates payment parameters.</p>
          <p><strong>4. Malformed Auth:</strong> Shows HTTP 403 for improper authorization headers</p>
          <p className="mt-4 p-3 bg-white dark:bg-gray-800 rounded border">
            <strong>Note:</strong> For successful access testing, use the main DevRail 402 interface or DevRail Debug page 
            which provide complete payment flows with proper nonce management.
          </p>
        </div>
      </div>
    </div>
  );
}