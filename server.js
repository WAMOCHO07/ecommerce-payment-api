const express = require('express');
const MpesaService = require('./mpesa-service');
require('dotenv').config();

const app = express();
app.use(express.json());

const mpesa = new MpesaService();

// API endpoint for STK Push
app.post('/api/stkpush', async (req, res) => {
    try {
        const { phone, amount, accountReference } = req.body;
        
        if (!phone || !amount) {
            return res.status(400).json({
                success: false,
                message: 'Phone and amount are required'
            });
        }
        
        const result = await mpesa.stkPush(phone, amount, accountReference || 'ORDER123');
        
        res.json({
            success: true,
            message: 'STK Push sent successfully',
            data: result
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Callback URL for M-Pesa to send payment confirmation
app.post('/callback', (req, res) => {
    console.log('📞 Callback received at:', new Date().toLocaleString());
    console.log('Body:', JSON.stringify(req.body, null, 2));
    
    // Always respond with success
    res.json({
        ResultCode: 0,
        ResultDesc: 'Success'
    });
});

// ✅ HOME PAGE - HTML Test Interface
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>M-Pesa STK Push Test</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    max-width: 600px;
                    margin: 50px auto;
                    padding: 20px;
                    background: #f5f5f5;
                }
                .container {
                    background: white;
                    padding: 30px;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                h1 {
                    color: #4CAF50;
                    text-align: center;
                }
                .form-group {
                    margin-bottom: 20px;
                }
                label {
                    display: block;
                    margin-bottom: 5px;
                    font-weight: bold;
                }
                input {
                    width: 100%;
                    padding: 10px;
                    border: 1px solid #ddd;
                    border-radius: 5px;
                    font-size: 16px;
                }
                button {
                    background: #4CAF50;
                    color: white;
                    padding: 15px 30px;
                    border: none;
                    border-radius: 5px;
                    font-size: 18px;
                    cursor: pointer;
                    width: 100%;
                }
                button:hover {
                    background: #45a049;
                }
                button:disabled {
                    background: #ccc;
                    cursor: not-allowed;
                }
                #result {
                    margin-top: 20px;
                    padding: 15px;
                    border-radius: 5px;
                    display: none;
                }
                .success {
                    background: #d4edda;
                    color: #155724;
                    display: block;
                    border: 1px solid #c3e6cb;
                }
                .error {
                    background: #f8d7da;
                    color: #721c24;
                    display: block;
                    border: 1px solid #f5c6cb;
                }
                .info {
                    background: #e7f3ff;
                    color: #004085;
                    display: block;
                    border: 1px solid #b8daff;
                }
                .status-box {
                    margin-top: 20px;
                    padding: 15px;
                    background: #f8f9fa;
                    border-radius: 5px;
                    font-family: monospace;
                    white-space: pre-wrap;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>💰 M-Pesa STK Push Test</h1>
                
                <div class="form-group">
                    <label for="phone">Phone Number:</label>
                    <input type="text" id="phone" value="254708374149" placeholder="254708374149">
                    <small style="color: #666;">Test phone: 254708374149</small>
                </div>
                
                <div class="form-group">
                    <label for="amount">Amount (KES):</label>
                    <input type="number" id="amount" value="10" min="1" placeholder="10">
                </div>
                
                <button onclick="sendSTKPush()" id="payBtn">Pay Now</button>
                
                <div id="result"></div>
                <div id="status" class="status-box"></div>
            </div>

            <script>
                async function sendSTKPush() {
                    const phone = document.getElementById('phone').value;
                    const amount = document.getElementById('amount').value;
                    const payBtn = document.getElementById('payBtn');
                    const resultDiv = document.getElementById('result');
                    const statusDiv = document.getElementById('status');
                    
                    // Disable button
                    payBtn.disabled = true;
                    payBtn.textContent = 'Processing...';
                    
                    // Show loading
                    resultDiv.className = 'info';
                    resultDiv.textContent = '⏳ Sending STK Push...';
                    resultDiv.style.display = 'block';
                    
                    statusDiv.innerHTML = '🔄 Initiating payment...';
                    
                    try {
                        const response = await fetch('/api/stkpush', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ phone, amount })
                        });
                        
                        const data = await response.json();
                        
                        if (data.success) {
                            resultDiv.className = 'success';
                            resultDiv.textContent = '✅ STK Push sent! Check your phone for the M-Pesa prompt.';
                            
                            statusDiv.innerHTML = \`
                                <strong>✅ SUCCESS!</strong><br>
                                CheckoutRequestID: \${data.data.CheckoutRequestID}<br>
                                Response: \${data.data.ResponseDescription}<br>
                                <br>
                                <em>⏳ Waiting for payment confirmation... Callback will appear in terminal</em>
                            \`;
                            
                            console.log('Payment initiated:', data);
                        } else {
                            throw new Error(data.message);
                        }
                        
                    } catch (error) {
                        resultDiv.className = 'error';
                        resultDiv.textContent = '❌ Error: ' + error.message;
                        
                        statusDiv.innerHTML = '<strong>❌ FAILED</strong><br>' + error.message;
                    } finally {
                        // Re-enable button
                        payBtn.disabled = false;
                        payBtn.textContent = 'Pay Now';
                    }
                }
            </script>
        </body>
        </html>
    `);
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`
    ╔════════════════════════════════════╗
    ║   🚀 M-PESA API RUNNING            ║
    ╠════════════════════════════════════╣
    ║   URL: http://localhost:${PORT}     ║
    ║   Test Page: http://localhost:${PORT} ║
    ║   API: POST /api/stkpush           ║
    ║   Callback: POST /callback         ║
    ╚════════════════════════════════════╝
    `);
});