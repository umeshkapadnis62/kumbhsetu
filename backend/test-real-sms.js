const axios = require('axios');
require('dotenv').config({ path: __dirname + '/.env' });

async function testSms() {
  const apiKey = process.env.FAST2SMS_API_KEY;
  const targetPhone = process.argv[2] || process.env.TEST_PHONE;

  console.log('========================================================');
  console.log('       KumbhSetu Real SMS Dispatch Verification         ');
  console.log('========================================================');

  if (!apiKey || apiKey.trim() === '') {
    console.log('❌ FAST2SMS_API_KEY is empty in backend/.env');
    console.log('\nTo get a FREE API key in 1 minute:');
    console.log('1. Go to https://www.fast2sms.com and sign up for free (gives free credits).');
    console.log('2. Click on "Dev API" on the left menu.');
    console.log('3. Copy your API Key.');
    console.log('4. Paste it in backend/.env: FAST2SMS_API_KEY="your_key"');
    console.log('\nThen run: node backend/test-real-sms.js <your-10-digit-mobile-number>');
    return;
  }

  if (!targetPhone) {
    console.log('❌ Please provide a 10-digit Indian mobile number to test:');
    console.log('Usage: node backend/test-real-sms.js 98XXXXXXXX');
    return;
  }

  const cleanPhone = targetPhone.replace(/[^0-9]/g, '').slice(-10);
  const testOtp = Math.floor(100000 + Math.random() * 900000).toString();

  console.log(`📡 Connecting to Fast2SMS Gateway...`);
  console.log(`📱 Target Mobile: +91 ${cleanPhone}`);
  console.log(`🔢 Test OTP to be delivered: ${testOtp}`);

  try {
    // Attempt 1: Quick SMS route ('q') which requires no website verification
    console.log('Attempting delivery via Fast2SMS Quick Route (q)...');
    let res = await axios.post(
      'https://www.fast2sms.com/dev/bulkV2',
      {
        route: 'q',
        message: `Your KumbhSetu verification OTP code is: ${testOtp}. Valid for 10 minutes. Jai Shri Ram.`,
        language: 'english',
        numbers: cleanPhone,
      },
      {
        headers: {
          authorization: apiKey.trim(),
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    );

    console.log('\n📩 Gateway Response (Quick Route):', JSON.stringify(res.data, null, 2));

    if (res.data && res.data.return === true) {
      console.log('\n✅ REAL SMS DISPATCHED SUCCESSFULLY VIA QUICK ROUTE!');
      console.log(`👉 Please check your mobile phone (+91 ${cleanPhone}) right now.`);
      console.log(`   You should receive an SMS with OTP: ${testOtp}`);
      return;
    }
  } catch (err) {
    console.log('Quick route note:', err.response?.data?.message || err.message);
  }

  try {
    // Attempt 2: OTP route
    console.log('\nAttempting delivery via Fast2SMS OTP Route...');
    const res = await axios.post(
      'https://www.fast2sms.com/dev/bulkV2',
      {
        route: 'otp',
        variables_values: testOtp,
        numbers: cleanPhone,
      },
      {
        headers: {
          authorization: apiKey.trim(),
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    );

    console.log('\n📩 Gateway Response (OTP Route):', JSON.stringify(res.data, null, 2));

    if (res.data && res.data.return === true) {
      console.log('\n✅ REAL SMS DISPATCHED SUCCESSFULLY!');
      console.log(`👉 Please check your mobile phone (+91 ${cleanPhone}) right now.`);
      console.log(`   You should receive an SMS with OTP: ${testOtp}`);
    } else {
      console.log('\n⚠️ Gateway returned message:', res.data.message || 'Unknown response');
    }
  } catch (err) {
    console.error('\n❌ HTTP Request Error:', err.response?.data || err.message);
  }
}

testSms();
