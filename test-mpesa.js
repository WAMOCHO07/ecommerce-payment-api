const MpesaService = require('./mpesa-service');
require('dotenv').config();

async function testSTKPush() {
    const mpesa = new MpesaService();
    
    try {
        console.log('🚀 Testing STK Push...');
        console.log('Using credentials from .env file');
        
        // Test phone number from Safaricom
        const phoneNumber = '254708374149';
        const amount = 10;
        
        console.log(`📱 Sending to phone: ${phoneNumber}`);
        console.log(`💰 Amount: KES ${amount}`);
        console.log('⏳ Waiting for response...\n');
        
        const result = await mpesa.stkPush(phoneNumber, amount, 'ORDER123', 'Test Payment');
        
        console.log('\n📋 RESPONSE:');
        console.log('===================');
        
        if (result.ResponseCode === '0') {
            console.log('✅ SUCCESS! STK Push sent to phone');
            console.log('🆔 CheckoutRequestID:', result.CheckoutRequestID);
            console.log('📝 Description:', result.ResponseDescription);
            console.log('💬 Message:', result.CustomerMessage);
        } else {
            console.log('❌ Failed with code:', result.ResponseCode);
            console.log('📝 Message:', result.ResponseDescription);
        }
        console.log('===================');
        
    } catch (error) {
        console.error('\n❌ ERROR:');
        console.error('===================');
        console.error('Message:', error.message);
        
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        }
        console.error('===================');
    }
}

// Run the test
testSTKPush();