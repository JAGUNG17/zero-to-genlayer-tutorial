import { createClient, createAccount } from 'genlayer-js';
import { localnet } from 'genlayer-js/chains';
import { TransactionStatus } from 'genlayer-js/types';

// --- Configuration --- 
// IMPORTANT: Replace with your actual deployed contract address
const CONTRACT_ADDRESS = '0x...'; // You will get this after deploying in Part 4

// --- Initialize GenLayer Client ---
const account = createAccount(); // Generates a new local account for signing transactions
const client = createClient({
    chain: localnet, // Connect to the local GenLayer network
    account: account,
});

// --- Helper Function to Display Results ---
function displayResult(elementId, message, isError = false) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.style.color = isError ? 'red' : 'green';
}

// --- Contract Interaction Functions ---
async function submitClaim() {
    const claimId = document.getElementById('claimIdInput').value;
    const statement = document.getElementById('statementInput').value;

    if (!claimId || !statement) {
        displayResult('claimStatusResult', 'Please enter both Claim ID and Statement.', true);
        return;
    }

    displayResult('claimStatusResult', 'Submitting claim... This may take a moment.', false);
    try {
        // Ensure the consensus smart contract is initialized
        await client.initializeConsensusSmartContract();

        const txHash = await client.writeContract({
            address: CONTRACT_ADDRESS,
            functionName: 'submit_claim',
            args: [claimId, statement],
            value: 0n,
        });

        displayResult('claimStatusResult', `Transaction sent: ${txHash}. Waiting for confirmation...`, false);

        const receipt = await client.waitForTransactionReceipt({
            hash: txHash,
            status: TransactionStatus.ACCEPTED,
            retries: 100,
            interval: 5000,
        });

        displayResult('claimStatusResult', `Claim '${claimId}' submitted successfully! Status: ${receipt.status}`, false);
    } catch (error) {
        console.error('Error submitting claim:', error);
        displayResult('claimStatusResult', `Error: ${error.message}`, true);
    }
}

async function checkClaimStatus() {
    const claimId = document.getElementById('checkClaimIdInput').value;

    if (!claimId) {
        displayResult('claimStatusResult', 'Please enter a Claim ID to check.', true);
        return;
    }

    displayResult('claimStatusResult', `Checking status for claim '${claimId}'...`, false);
    try {
        const status = await client.readContract({
            address: CONTRACT_ADDRESS,
            functionName: 'get_claim_status',
            args: [claimId],
        });
        displayResult('claimStatusResult', `Status for '${claimId}': ${status}`, false);
    } catch (error) {
        console.error('Error checking claim status:', error);
        displayResult('claimStatusResult', `Error: ${error.message}`, true);
    }
}

async function getAllClaims() {
    displayResult('allClaimsResult', 'Fetching all claims...', false);
    try {
        const allClaims = await client.readContract({
            address: CONTRACT_ADDRESS,
            functionName: 'get_all_claims',
            args: [],
        });
        document.getElementById('allClaimsResult').textContent = JSON.stringify(allClaims, null, 2);
        document.getElementById('allClaimsResult').style.color = 'black';
    } catch (error) {
        console.error('Error fetching all claims:', error);
        displayResult('allClaimsResult', `Error: ${error.message}`, true);
    }
}

// --- Event Listeners ---
document.getElementById('submitClaimBtn').addEventListener('click', submitClaim);
document.getElementById('checkStatusBtn').addEventListener('click', checkClaimStatus);
document.getElementById('getAllClaimsBtn').addEventListener('click', getAllClaims);

// Initial check to ensure client is ready
client.initializeConsensusSmartContract().then(() => {
    console.log('GenLayer client initialized and ready.');
}).catch(error => {
    console.error('Failed to initialize GenLayer client:', error);
    alert('Failed to connect to GenLayer network. Please ensure your localnet is running.');
});
