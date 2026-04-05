#!/usr/bin/env node

/**
 * Create Test Tokens for AstroSwap
 * Creates USDC and USDT test tokens on Stellar Testnet
 */

import { Keypair, Networks, TransactionBuilder, Operation, Asset, Horizon, BASE_FEE } from '@stellar/stellar-sdk';

const server = new Horizon.Server('https://horizon-testnet.stellar.org');

// Deployer account (from stellar keys)
const deployerSecret = process.env.DEPLOYER_SECRET || '';
if (!deployerSecret) {
  console.error('❌ DEPLOYER_SECRET environment variable not set');
  process.exit(1);
}

const deployerKeypair = Keypair.fromSecret(deployerSecret);
const deployerPublic = deployerKeypair.publicKey();

console.log('='.repeat(60));
console.log('Creating Test Tokens for AstroSwap');
console.log('='.repeat(60));
console.log('Deployer:', deployerPublic);
console.log('Network: Testnet');
console.log('');

// Tokens to create
const tokens = [
  { code: 'USDC', amount: '1000000' }, // 1M USDC
  { code: 'USDT', amount: '1000000' }, // 1M USDT
];

const createdTokens = [];

for (const token of tokens) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Creating ${token.code} Token`);
  console.log('='.repeat(60));

  try {
    // Step 1: Create issuer account
    console.log('\n1. Creating issuer account...');
    const issuerKeypair = Keypair.random();
    const issuerPublic = issuerKeypair.publicKey();
    const issuerSecret = issuerKeypair.secret();

    console.log(`   Issuer: ${issuerPublic}`);

    // Fund issuer
    console.log('   Funding issuer via Friendbot...');
    const fundResponse = await fetch(`https://friendbot.stellar.org/?addr=${issuerPublic}`);
    const fundResult = await fundResponse.json();

    if (!fundResponse.ok) {
      throw new Error(`Friendbot failed: ${JSON.stringify(fundResult)}`);
    }

    console.log('   ✅ Issuer funded');

    await new Promise(r => setTimeout(r, 3000));

    // Create asset
    const asset = new Asset(token.code, issuerPublic);

    // Step 2: Deployer creates trustline
    console.log(`\n2. Creating trustline for ${token.code}...`);
    const deployerAccount = await server.loadAccount(deployerPublic);
    const trustTx = new TransactionBuilder(deployerAccount, {
      fee: BASE_FEE,
      networkPassphrase: Networks.TESTNET,
    })
      .addOperation(Operation.changeTrust({
        asset: asset,
        limit: token.amount,
      }))
      .setTimeout(30)
      .build();

    trustTx.sign(deployerKeypair);
    const trustResult = await server.submitTransaction(trustTx);
    console.log(`   ✅ Trustline created: ${trustResult.hash.substring(0, 8)}...`);

    await new Promise(r => setTimeout(r, 2000));

    // Step 3: Issuer sends tokens to deployer
    console.log(`\n3. Minting ${token.amount} ${token.code}...`);
    const issuerAccount = await server.loadAccount(issuerPublic);
    const paymentTx = new TransactionBuilder(issuerAccount, {
      fee: BASE_FEE,
      networkPassphrase: Networks.TESTNET,
    })
      .addOperation(Operation.payment({
        destination: deployerPublic,
        asset: asset,
        amount: token.amount,
      }))
      .setTimeout(30)
      .build();

    paymentTx.sign(issuerKeypair);
    const paymentResult = await server.submitTransaction(paymentTx);
    console.log(`   ✅ Tokens minted: ${paymentResult.hash.substring(0, 8)}...`);

    createdTokens.push({
      code: token.code,
      issuer: issuerPublic,
      issuerSecret: issuerSecret,
      asset: `${token.code}:${issuerPublic}`,
      amount: token.amount,
    });

    console.log(`\n✅ ${token.code} Token Created Successfully!`);
    console.log(`   Code: ${token.code}`);
    console.log(`   Issuer: ${issuerPublic}`);
    console.log(`   Balance: ${token.amount}`);

  } catch (error) {
    console.error(`\n❌ Error creating ${token.code}:`, error.message);
    if (error.response) {
      console.error('Response:', JSON.stringify(error.response, null, 2));
    }
  }
}

// Summary
console.log('\n' + '='.repeat(60));
console.log('Token Creation Summary');
console.log('='.repeat(60));
console.log(`Total Tokens Created: ${createdTokens.length}/${tokens.length}`);
console.log('');

if (createdTokens.length > 0) {
  console.log('Created Tokens:');
  for (const token of createdTokens) {
    console.log(`\n  ${token.code}:`);
    console.log(`    Issuer: ${token.issuer}`);
    console.log(`    Asset: ${token.asset}`);
    console.log(`    Amount: ${token.amount}`);
  }

  console.log('\n' + '='.repeat(60));
  console.log('Next Steps:');
  console.log('='.repeat(60));
  console.log('1. Save issuer secrets securely');
  console.log('2. Create pairs on Factory contract');
  console.log('3. Add liquidity to pairs');
  console.log('4. Test swap operations');
}

console.log('');
