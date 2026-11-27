# OrbitForm

Form endpoints that just work.
Zero client SDKs. Zero server configuration. Submissions routed directly into verified inboxes.

Built on custom NanoJS C++17 runtime by Priyanshu Gaurav.

## Features

* NanoJS Engine: C++17 native interpreter with zero external npm dependencies
* Realtime Delivery: DKIM verified email dispatch
* Webhook Fanout: Realtime HTTP notifications for Discord Slack and custom REST APIs
* Spam Shield: Invisible honeypot trap and disposable email blocking
* Interactive Console: Live submission stream analytics and project routing controls
* Google Authentication: One click sign in with OAuth verification
* Automatic Keepalive: Periodic self ping mechanism preventing cloud container sleep

## Quick Start

1. Clone repository
git clone https://github.com/priyanshugaurav/OrbitForm.git
cd OrbitForm

2. Install dependencies
npm install

3. Run development server
npm run dev

## Cloud Deployment

Deploy with Docker on Railway or Render.

### Railway Deployment

1. Connect your GitHub repository to Railway
2. Railway detects Dockerfile automatically
3. Configure environment variables in Railway dashboard
4. Deploy service

### Render Deployment

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Select Docker as runtime environment
4. Add environment variables
5. Deploy service

## Environment Variables

* RESEND_API_KEY: Resend API key for outbound mail dispatch
* MONGODB_URI: MongoDB Atlas connection string for persistent database storage
* GOOGLE_CLIENT_ID: Google OAuth client identifier
* PORT: Public listening port for gateway
* SELF_URL: Public URL for automated keepalive requests

## Architecture

Form Submissions to Cloud Gateway to NanoJS C++ Runtime

NanoJS C++ Runtime routes to:
* Spam Shield honeypot validation
* MongoDB Atlas persistence layer
* Outbound mail dispatch
* Outbound webhook dispatch

Created by Priyanshu Gaurav with NanoJS C++17
