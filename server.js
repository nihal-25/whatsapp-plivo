require('dotenv').config();
const express = require('express');
const plivo = require('plivo');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Initialize Plivo client
const client = new plivo.Client(
  process.env.PLIVO_AUTH_ID,
  process.env.PLIVO_AUTH_TOKEN
);

// ============================================
// HEALTH CHECK
// ============================================
app.get('/', (req, res) => {
  res.json({
    status: 'WhatsApp Calling Server Running',
    endpoints: {
      inbound: 'POST /receive_call/',
      outbound: 'POST /make_outbound_call',
      status: 'POST /call_status/'
    }
  });
});

// ============================================
// INBOUND CALL HANDLER (User calls you)
// ============================================
app.post('/receive_call/', (req, res) => {
  console.log('\n========== INCOMING CALL ==========');
  console.log('From:', req.body.From);
  console.log('To:', req.body.To);
  console.log('CallUUID:', req.body.CallUUID);
  console.log('====================================\n');

  const response = new plivo.Response();
  response.addSpeak(
    'Welcome to our WhatsApp calling service. Thank you for calling.',
    { voice: 'Polly.Joanna', language: 'en-US' }
  );

  res.set('Content-Type', 'application/xml');
  res.send(response.toXML());
});

// ============================================
// CALL STATUS WEBHOOK
// ============================================
app.post('/call_status/', (req, res) => {
  console.log('\n========== CALL STATUS ==========');
  console.log('CallUUID:', req.body.CallUUID);
  console.log('Status:', req.body.CallStatus);
  console.log('Duration:', req.body.Duration, 'seconds');
  console.log('==================================\n');
  res.status(200).send('OK');
});

// ============================================
// FALLBACK HANDLER
// ============================================
app.post('/fallback/', (req, res) => {
  console.log('Fallback triggered');
  const response = new plivo.Response();
  response.addSpeak('Technical difficulties. Please try again later.');
  res.set('Content-Type', 'application/xml');
  res.send(response.toXML());
});

// ============================================
// OUTBOUND CALL (Business calls user)
// ============================================
app.post('/make_outbound_call', async (req, res) => {
  const { recipientNumber } = req.body;

  if (!recipientNumber) {
    return res.status(400).json({
      success: false,
      error: 'recipientNumber is required'
    });
  }

  console.log('\n========== OUTBOUND CALL ==========');
  console.log('Calling:', recipientNumber);
  console.log('From:', process.env.WHATSAPP_BUSINESS_NUMBER);
  console.log('====================================\n');

  try {
    const response = await client.calls.create(
      process.env.WHATSAPP_BUSINESS_NUMBER, // From
      recipientNumber,                       // To
      process.env.BASE_URL + '/outbound_answer/', // Answer URL
      {
        answerMethod: 'POST',
        hangupUrl: process.env.BASE_URL + '/call_status/',
        hangupMethod: 'POST',
        callType: 'whatsapp'
      }
    );

    console.log('Call initiated:', response.requestUuid);
    res.json({
      success: true,
      message: 'Outbound call initiated',
      requestUuid: response.requestUuid
    });
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// OUTBOUND CALL ANSWER HANDLER
// ============================================
app.post('/outbound_answer/', (req, res) => {
  console.log('\n========== OUTBOUND ANSWERED ==========');
  console.log('CallUUID:', req.body.CallUUID);
  console.log('========================================\n');

  const response = new plivo.Response();
  response.addSpeak(
    'Hello! This is a callback from our business. Thank you for your time. Goodbye!',
    { voice: 'Polly.Joanna', language: 'en-US' }
  );

  res.set('Content-Type', 'application/xml');
  res.send(response.toXML());
});

// ============================================
// START SERVER
// ============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('\n🚀 Server running on port', PORT);
  console.log('📞 Business Number:', process.env.WHATSAPP_BUSINESS_NUMBER);
  console.log('\nEndpoints:');
  console.log('  POST /receive_call/     - Inbound calls');
  console.log('  POST /make_outbound_call - Outbound calls');
  console.log('  POST /call_status/      - Call status');
  console.log('  POST /fallback/         - Fallback\n');
});