// src/index.js

import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

import { Amplify } from 'aws-amplify';

Amplify.configure({
  "aws_project_region": "us-east-1",
  "aws_cognito_region": "us-east-1",
  "aws_user_pools_id": "us-east-1_aPHM2EZoF",
  "aws_user_pools_web_client_id": "7isdntjc7urrjtdc55nldu9u7k",
  
  // --- THIS IS THE CORRECTED API CONFIGURATION ---
  // It uses the "aws-exports.js" format to match your Cognito keys
  "aws_cloud_logic_custom": [
    {
      "name": "LeaveAPI",
      "endpoint": "https://nq870j8lff.execute-api.us-east-1.amazonaws.com/prod",
      "region": "us-east-1"
    }
  ]
  // ------------------------------------------------
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);