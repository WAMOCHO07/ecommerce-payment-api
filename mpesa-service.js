const axios = require('axios');
require('dotenv').config();

class MpesaService {
    constructor() {
        // These come from .env file
        this.consumerKey = process.env.CONSUMER_KEY;
        this.consumerSecret = process.env.CONSUMER_SECRET;
        this.passkey = process.env.PASSKEY;
        this.shortCode = process.env.SHORTCODE || '174379';
        this.baseURL = 'https://sandbox.safaricom.co.ke';
    }

    async getAccessToken() {
        const auth = Buffer.from(`${this.consumerKey}:${this.consumerSecret}`).toString('base64');
        
        try {
            const response = await axios.get(
                `${this.baseURL}/oauth/v1/generate?grant_type=client_credentials`,
                {
                    headers: {
                        Authorization: `Basic ${auth}`
                    }
                }
            );
            console.log('✅ Access Token Generated');
            return response.data.access_token;
        } catch (error) {
            console.error('❌ Error getting token:', error.response?.data || error.message);
            throw error;
        }
    }

    getTimestamp() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        return `${year}${month}${day}${hours}${minutes}${seconds}`;
    }

    generatePassword(timestamp) {
        const passwordString = this.shortCode + this.passkey + timestamp;
        return Buffer.from(passwordString).toString('base64');
    }

    formatPhoneNumber(phone) {
        let cleaned = phone.replace(/\D/g, '');
        
        if (cleaned.startsWith('0')) {
            cleaned = '254' + cleaned.substring(1);
        } else if (cleaned.startsWith('7')) {
            cleaned = '254' + cleaned;
        }
        
        return cleaned;
    }

    async stkPush(phoneNumber, amount, accountReference = 'Test123', transactionDesc = 'Test Payment') {
        try {
            const token = await this.getAccessToken();
            const timestamp = this.getTimestamp();
            const password = this.generatePassword(timestamp);
            const formattedPhone = this.formatPhoneNumber(phoneNumber);
            
            console.log('📤 Sending STK Push Request...');
            
            const requestBody = {
                BusinessShortCode: this.shortCode,
                Password: password,
                Timestamp: timestamp,
                TransactionType: 'CustomerPayBillOnline',
                Amount: amount,
                PartyA: formattedPhone,
                PartyB: this.shortCode,
                PhoneNumber: formattedPhone,
                CallBackURL: 'https://armanda-lynxlike-von.ngrok-free.dev/callback',
                AccountReference: accountReference,
                TransactionDesc: transactionDesc
            };

            const response = await axios.post(
                `${this.baseURL}/mpesa/stkpush/v1/processrequest`,
                requestBody,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            
            return response.data;

        } catch (error) {
            console.error('❌ STK Push Error:', error.response?.data || error.message);
            throw error;
        }
    }
}

// ✅ THIS IS THE IMPORTANT PART - Export the class
module.exports = MpesaService;