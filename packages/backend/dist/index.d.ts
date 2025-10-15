declare global {
    namespace Express {
        interface Request {
            verifiedPayment?: {
                txHash: string;
                payer: string;
                amount: string;
                nonce: string;
            };
        }
    }
}
export {};
//# sourceMappingURL=index.d.ts.map