#!/bin/bash

# Create Test Pairs on AstroSwap Factory
# Factory: CDXVWXJDBOLJU2DDTDSP4HY6HK3OTIYVD4SVG5MLTBOJ36OO5ASQUSCO

set -e

FACTORY="CDXVWXJDBOLJU2DDTDSP4HY6HK3OTIYVD4SVG5MLTBOJ36OO5ASQUSCO"
DEPLOYER="astroswap-deployer-testnet"
DEPLOYER_ADDR="GCXJ6ID2FQ66MKIQT7JVOSS67HFQ7EPRODJ7VV7WUDBZZOLUSLEYZQE4"

# XLM SAC Address (Stellar Asset Contract for XLM)
XLM="CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC"

# Test tokens SAC addresses (needed for Soroban contracts)
USDC="CCYHOMAAC5I6WEVOITWUGPEVXAPRICJYPAOAAHABSXJEPWYCPX6V4J5W"
USDT="CDQEPIOWSQ4YPCHEI3U5U5XJATMORSXR63Y5UGUUOTC6QXFLGRX7OL2T"

echo "============================================================"
echo "Creating Test Pairs on AstroSwap Factory"
echo "============================================================"
echo "Factory: $FACTORY"
echo "Deployer: $DEPLOYER"
echo ""

# Pair 1: USDC/XLM
echo "============================================================"
echo "Creating Pair 1: USDC/XLM"
echo "============================================================"
stellar contract invoke \
  --id "$FACTORY" \
  --network testnet \
  --source "$DEPLOYER" \
  -- create_pair \
  --caller "$DEPLOYER_ADDR" \
  --token_a "$USDC" \
  --token_b "$XLM"

echo "✅ USDC/XLM pair created"
echo ""
sleep 3

# Pair 2: USDT/XLM
echo "============================================================"
echo "Creating Pair 2: USDT/XLM"
echo "============================================================"
stellar contract invoke \
  --id "$FACTORY" \
  --network testnet \
  --source "$DEPLOYER" \
  -- create_pair \
  --caller "$DEPLOYER_ADDR" \
  --token_a "$USDT" \
  --token_b "$XLM"

echo "✅ USDT/XLM pair created"
echo ""
sleep 3

# Pair 3: USDC/USDT
echo "============================================================"
echo "Creating Pair 3: USDC/USDT"
echo "============================================================"
stellar contract invoke \
  --id "$FACTORY" \
  --network testnet \
  --source "$DEPLOYER" \
  -- create_pair \
  --caller "$DEPLOYER_ADDR" \
  --token_a "$USDC" \
  --token_b "$USDT"

echo "✅ USDC/USDT pair created"
echo ""

# Check total pairs
echo "============================================================"
echo "Verifying Pairs"
echo "============================================================"
stellar contract invoke \
  --id "$FACTORY" \
  --network testnet \
  --source "$DEPLOYER" \
  -- all_pairs_length

echo ""
echo "============================================================"
echo "✅ All Pairs Created Successfully!"
echo "============================================================"
