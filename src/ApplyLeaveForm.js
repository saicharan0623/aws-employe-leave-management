// src/ApplyLeaveForm.js

import React, { useState } from 'react';
import { post } from '@aws-amplify/api';
import { fetchAuthSession } from '@aws-amplify/auth';
import { Button, TextField, View } from '@aws-amplify/ui-react';

export function ApplyLeaveForm({ onApplySuccess }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const session = await fetchAuthSession();
      const idToken = session.tokens?.idToken?.toString();
      if (!idToken) throw new Error("Not authenticated");

      const apiName = 'LeaveAPI';
      const path = '/leave';
      
      const myInit = {
        body: { startDate, endDate, reason },
        headers: { Authorization: `Bearer ${idToken}` }
      };

      const response = await post({ apiName, path, options: myInit }).response;
      await response.body.json(); 
      
      setLoading(false);
      setStartDate('');
      setEndDate('');
      setReason('');
      onApplySuccess(); 

    } catch (err) {
      console.error("Failed to apply for leave", err);
      // --- FIXED CATCH BLOCK ---
      let errorMsg = err.message;
      try {
        const errorText = await err.response?.body.text();
        if (errorText) {
          errorMsg = JSON.parse(errorText).error || errorMsg;
        }
      } catch (parseError) { /* Not JSON, use default error */ }
      setError(errorMsg);
      // -------------------------
      setLoading(false);
    }
  };

  return (
    <View as="form" onSubmit={handleSubmit} width="30rem" margin="1rem 0">
      <h3>Apply for Leave</h3>
      <TextField
        label="Start Date"
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        isRequired
      />
      <TextField
        label="End Date"
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
        isRequired
      />
      <TextField
        label="Reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        isRequired
      />
      <Button type="submit" variation="primary" isLoading={loading}>
        Submit Request
      </Button>
      {error && <View color="red.80">{error}</View>}
    </View>
  );
}