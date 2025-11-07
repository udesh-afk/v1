#!/usr/bin/env node

/**
 * Demo Token Generator
 * 
 * Generates demo tokens for all roles and outputs deep links and QR codes.
 * 
 * Usage:
 *   node scripts/generate-demo-tokens.js --tenant STXAV --hmac-secret YOUR_SECRET
 * 
 * Or set environment variables:
 *   DEMO_HMAC_SECRET=your_secret node scripts/generate-demo-tokens.js --tenant STXAV
 */

const crypto = require('crypto');
const https = require('https');
const http = require('http');
const { URL } = require('url');

const ROLES = [
  'campus_manager',
  'rector',
  'warden',
  'guard',
  'hk_supervisor',
  'rm_supervisor',
  'laundry_manager',
  'sports_manager',
];

// Parse command line arguments
const args = process.argv.slice(2);
const tenantArg = args.find(arg => arg.startsWith('--tenant='))?.split('=')[1] || args[args.indexOf('--tenant') + 1];
const hmacSecretArg = args.find(arg => arg.startsWith('--hmac-secret='))?.split('=')[1] || args[args.indexOf('--hmac-secret') + 1];
const apiBaseArg = args.find(arg => arg.startsWith('--api='))?.split('=')[1] || args[args.indexOf('--api') + 1];

const TENANT = tenantArg || process.env.DEMO_TENANT || 'STXAV';
const HMAC_SECRET = hmacSecretArg || process.env.DEMO_HMAC_SECRET;
const API_BASE = apiBaseArg || process.env.DEMO_API_BASE || `https://${TENANT.toLowerCase()}.mapservices.in`;

if (!HMAC_SECRET) {
  console.error('Error: DEMO_HMAC_SECRET is required');
  console.error('Usage: node scripts/generate-demo-tokens.js --tenant STXAV --hmac-secret YOUR_SECRET');
  process.exit(1);
}

/**
 * Generate a random nonce
 */
function generateNonce() {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Generate HMAC signature
 */
function generateSignature(tenantId, role, nonce) {
  const payload = `${tenantId}|${role}|${nonce}`;
  return crypto.createHmac('sha256', HMAC_SECRET).update(payload).digest('hex');
}

/**
 * Make HTTP request
 */
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;
    
    const req = client.request(url, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);
    
    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    
    req.end();
  });
}

/**
 * Get nonce from server
 */
async function getNonce(apiBase) {
  const url = `${apiBase}/v1/demo/nonce`;
  const response = await makeRequest(url);
  
  if (response.status !== 200) {
    throw new Error(`Failed to get nonce: ${response.status}`);
  }
  
  return response.data.data.nonce;
}

/**
 * Issue demo token
 */
async function issueToken(apiBase, tenantId, role) {
  const nonce = await getNonce(apiBase);
  const sig = generateSignature(tenantId, role, nonce);
  
  const url = `${apiBase}/v1/demo/session`;
  const response = await makeRequest(url, {
    method: 'POST',
    body: {
      role,
      nonce,
      sig,
    },
  });
  
  if (response.status !== 200) {
    throw new Error(`Failed to issue token for ${role}: ${response.status} - ${JSON.stringify(response.data)}`);
  }
  
  return response.data.data;
}

/**
 * Generate deep link URL
 */
function generateDeepLink(tokenData) {
  const params = new URLSearchParams({
    tenant: tokenData.tenant.code,
    token: tokenData.token,
    role: tokenData.user.role,
    api: encodeURIComponent(tokenData.tenant.apiUrl),
    tenantId: tokenData.tenant.id,
    tenantName: tokenData.tenant.name,
    tenantDomain: tokenData.tenant.domain || '',
    userId: tokenData.user.id,
    userName: tokenData.user.name,
    userPhone: tokenData.user.phone || '',
    userEmail: tokenData.user.email || '',
  });
  
  return `maphms://auth/demo?${params.toString()}`;
}

/**
 * Main function
 */
async function main() {
  console.log(`\n🔐 Generating demo tokens for tenant: ${TENANT}`);
  console.log(`📡 API Base: ${API_BASE}\n`);
  
  // For now, we'll use a placeholder tenant ID
  // In production, you'd fetch this from the API
  const tenantId = TENANT; // This should be the actual tenant UUID
  
  const results = [];
  
  for (const role of ROLES) {
    try {
      console.log(`⏳ Generating token for ${role}...`);
      const tokenData = await issueToken(API_BASE, tenantId, role);
      const deepLink = generateDeepLink(tokenData);
      
      results.push({
        role,
        token: tokenData.token,
        deepLink,
        expiresAt: tokenData.expires_at,
        user: tokenData.user,
        tenant: tokenData.tenant,
      });
      
      console.log(`✅ ${role} token generated`);
    } catch (error) {
      console.error(`❌ Failed to generate token for ${role}:`, error.message);
      results.push({
        role,
        error: error.message,
      });
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('📋 DEMO TOKENS SUMMARY');
  console.log('='.repeat(80) + '\n');
  
  // Output deep links
  console.log('🔗 Deep Links:\n');
  results.forEach((result) => {
    if (result.error) {
      console.log(`❌ ${result.role}: ${result.error}\n`);
    } else {
      console.log(`${result.role}:`);
      console.log(`  ${result.deepLink}\n`);
    }
  });
  
  // Output JSON for Maestro
  console.log('\n📄 JSON for Maestro:\n');
  const maestroJson = {
    tenant: TENANT,
    apiBase: API_BASE,
    roles: results.filter(r => !r.error).map(r => ({
      role: r.role,
      deepLink: r.deepLink,
      expiresAt: r.expiresAt,
    })),
  };
  console.log(JSON.stringify(maestroJson, null, 2));
  
  // Output QR code instructions
  console.log('\n📱 To generate QR codes, use:');
  console.log('   qrcode-terminal or https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=URL');
  
  console.log('\n✅ Done!\n');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

