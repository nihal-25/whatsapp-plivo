# WhatsApp Plivo Calling

An Express server for handling WhatsApp voice calls through the Plivo Calling API. It answers inbound WhatsApp calls with a spoken greeting, initiates outbound WhatsApp calls to recipients, and logs call-status webhooks, using Plivo XML responses to control call flow.

## Features

- Inbound WhatsApp call handling with a spoken welcome message (Plivo XML / `Speak`)
- Outbound WhatsApp call initiation via a REST endpoint
- Outbound call answer handler with a spoken callback message
- Call-status webhook logging (status and duration)
- Fallback handler for technical difficulties
- Health-check endpoint listing available routes

## Tech Stack

- Node.js
- Express
- Plivo Node.js SDK
- dotenv, body-parser

## Prerequisites

- Node.js 16+ and npm
- A Plivo account with WhatsApp calling enabled and an XML application configured
- An ngrok (or equivalent) tunnel to expose the local server

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root (create a `.env.example` to share with the team) with the following variables:

   ```
   PLIVO_AUTH_ID=your_plivo_auth_id
   PLIVO_AUTH_TOKEN=your_plivo_auth_token
   WHATSAPP_BUSINESS_NUMBER=+1XXXXXXXXXX
   BASE_URL=https://your-ngrok-url.ngrok.io
   PORT=3000
   ```

   | Variable | Required | Description |
   |---|---|---|
   | `PLIVO_AUTH_ID` | Yes | Plivo account Auth ID |
   | `PLIVO_AUTH_TOKEN` | Yes | Plivo account Auth Token |
   | `WHATSAPP_BUSINESS_NUMBER` | Yes | WhatsApp number used as the call source |
   | `BASE_URL` | Yes (for outbound) | Public base URL used to build answer and hangup callback URLs |
   | `PORT` | No | Server port (defaults to `3000`) |

## Usage

Start the server:

```bash
node server.js
```

Expose it publicly and configure your Plivo XML application:

```bash
ngrok http 3000
```

Set the XML application's answer URL to `https://<your-ngrok-url>/receive_call/` and assign the application to your WhatsApp number in the Plivo console. Then place a WhatsApp call to the number.

Trigger an outbound call:

```bash
curl -X POST http://localhost:3000/make_outbound_call \
  -H "Content-Type: application/json" \
  -d '{"recipientNumber": "919902443540"}'
```

### Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/` | Health check / endpoint listing |
| POST | `/receive_call/` | Inbound call answer handler |
| POST | `/make_outbound_call` | Initiate an outbound call (`recipientNumber` in body) |
| POST | `/outbound_answer/` | Outbound call answer handler |
| POST | `/call_status/` | Call-status webhook |
| POST | `/fallback/` | Fallback handler |

## Project Structure

```
whatsapp-plivo/
├── server.js          # Express server: inbound/outbound call handling and webhooks
└── package.json
```
