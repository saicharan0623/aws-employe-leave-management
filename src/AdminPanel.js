// src/AdminPanel.js

import React, { useState, useEffect } from 'react';
import { get, put } from '@aws-amplify/api';
import { fetchAuthSession } from '@aws-amplify/auth';
import { View, Heading, Text, Loader, Flex, Badge, Button, ButtonGroup } from '@aws-amplify/ui-react';

const StatusBadge = ({ status }) => {
  let variation;
  if (status === 'APPROVED') variation = 'success';
  else if (status === 'REJECTED') variation = 'error';
  else variation = 'warning'; 

  return <Badge variation={variation}>{status}</Badge>;
};

function RequestCard({ request, onUpdate }) {
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (newStatus) => {
    setLoading(true);
    try {
      const apiName = 'LeaveAPI';
      const path = '/admin/leave'; 

      const session = await fetchAuthSession();
      const idToken = session.tokens?.idToken?.toString();
      if (!idToken) throw new Error("Not authenticated");

      const myInit = {
        headers: { Authorization: `Bearer ${idToken}` },
        body: {
          leaveId: request.leaveId,
          newStatus: newStatus,
          employeeEmail: request.employeeEmail,
          employeeName: request.employeeName,
          reason: request.reason,
        }
      };

      const response = await put({ apiName, path, options: myInit }).response;
      await response.body.json();
      onUpdate(); 

    } catch (err) {
      console.error("Failed to update status", err);
      // --- FIXED CATCH BLOCK ---
      let errorMsg = err.message;
      try {
        const errorText = await err.response?.body.text();
        if (errorText) {
          errorMsg = JSON.parse(errorText).error || errorMsg;
        }
      } catch (parseError) { /* Not JSON, use default error */ }
      console.error("Lambda Error:", errorMsg);
      // -------------------------
      setLoading(false);
    }
  };

  return (
    <Flex
      direction="column"
      border="1px solid var(--amplify-colors-border-secondary)"
      borderRadius="medium"
      padding="1rem"
      margin="1rem 0"
    >
      <Flex justifyContent="space-between">
        <View>
          <Heading level={5}>{request.reason}</Heading>
          <Text>
            <strong>{request.employeeName}</strong> ({request.employeeEmail})
          </Text>
        </View>
        <StatusBadge status={request.status} />
      </Flex>
      <Text>
        From: <strong>{request.startDate}</strong> to <strong>{request.endDate}</strong>
      </Text>
      <Text fontSize="small" color="neutral.70">
        Applied on: {new Date(request.createdAt).toLocaleDateString()}
      </Text>
      
      <ButtonGroup marginTop="1rem">
        <Button variation="primary" onClick={() => handleUpdate('APPROVED')} isLoading={loading}>
          Approve
        </Button>
        <Button variation="destructive" onClick={() => handleUpdate('REJECTED')} isLoading={loading}>
          Reject
        </Button>
      </ButtonGroup>
    </Flex>
  );
}

export function AdminPanel() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0); 

  useEffect(() => {
    const fetchRequests = async () => {
      setLoading(true);
      setError(null);
      try {
        const apiName = 'LeaveAPI';
        const path = '/admin/leave'; 

        const session = await fetchAuthSession();
        const idToken = session.tokens?.idToken?.toString();
        if (!idToken) throw new Error("Not authenticated");

        const myInit = { headers: { Authorization: `Bearer ${idToken}` } };

        const response = await get({ apiName, path, options: myInit }).response;
        const result = await response.body.json(); 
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
      <Heading level={3}>Pending Leave Requests</Heading>
      {requests.length === 0 ? (
        <Text>There are no pending leave requests.</Text>
      ) : (
        requests.map(req => (
          <RequestCard 
            key={req.leaveId} 
            request={req} 
            onUpdate={() => setRefreshKey(k => k + 1)} 
          />
        ))
      )}
    </View>
  );
}