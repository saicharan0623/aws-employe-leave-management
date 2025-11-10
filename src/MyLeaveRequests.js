// src/MyLeaveRequests.js

import React, { useState, useEffect } from 'react';
import { get } from '@aws-amplify/api';
import { fetchAuthSession } from '@aws-amplify/auth';
import { View, Heading, Text, Loader, Flex, Badge } from '@aws-amplify/ui-react';

const StatusBadge = ({ status }) => {
  let variation;
  if (status === 'APPROVED') variation = 'success';
  else if (status === 'REJECTED') variation = 'error';
  else variation = 'warning'; 

  return <Badge variation={variation}>{status}</Badge>;
};

export function MyLeaveRequests({ refreshKey }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRequests = async () => {
      setLoading(true);
      setError(null);
      try {
        const apiName = 'LeaveAPI';
        const path = '/leave';

        const session = await fetchAuthSession();
        const idToken = session.tokens?.idToken?.toString();
        if (!idToken) throw new Error("Not authenticated");

        const myInit = { headers: { Authorization: `Bearer ${idToken}` } };

        const response = await get({ apiName, path, options: myInit }).response;
        const result = await response.body.json(); 

        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setRequests(result);

      } catch (err) {
        console.error("Failed to fetch requests", err);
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
      }
      setLoading(false);
    };

    fetchRequests();
  }, [refreshKey]); 

  if (loading) return <Loader />;
  if (error) return <Text color="red.80">{error}</Text>;

  return (
    <View width="100%" maxWidth="50rem" margin="1rem 0">
      <Heading level={3}>My Leave History</Heading>
      {requests.length === 0 ? (
        <Text>You have not applied for any leave.</Text>
      ) : (
        requests.map(req => (
          <Flex
            key={req.leaveId}
            direction="column"
            border="1px solid var(--amplify-colors-border-secondary)"
            borderRadius="medium"
            padding="1rem"
            margin="1rem 0"
          >
            <Flex justifyContent="space-between">
              <Heading level={5}>{req.reason}</Heading>
              <StatusBadge status={req.status} />
            </Flex>
            <Text>
              From: <strong>{req.startDate}</strong> to <strong>{req.endDate}</strong>
            </Text>
            <Text fontSize="small" color="neutral.70">
              Applied on: {new Date(req.createdAt).toLocaleDateString()}
            </Text>
          </Flex>
        ))
      )}
    </View>
  );
}