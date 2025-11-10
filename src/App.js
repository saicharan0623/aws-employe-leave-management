// src/App.js

import React, { useState, useEffect } from 'react';
// THIS IS THE ONLY IMPORT FROM UI-REACT
import { Authenticator, Button, Heading, View, Flex, Loader } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { fetchAuthSession } from '@aws-amplify/auth'; // We need this!

// Import our new components
import { ApplyLeaveForm } from './ApplyLeaveForm';
import { MyLeaveRequests } from './MyLeaveRequests';
import { AdminPanel } from './AdminPanel';

// This is the new, smart component that loads the correct dashboard
function AppContent({ user, signOut }) {
  // We will store the admin status in state
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    // This function runs once when the component loads
    const checkAdminStatus = async () => {
      try {
        const session = await fetchAuthSession();
        // Get the ID token, which contains the user's groups
        const idToken = session.tokens?.idToken?.toString();
        
        // This is a manual way to decode the token to read its payload
        const payload = JSON.parse(atob(idToken.split('.')[1]));
        
        // Get the groups array from the token payload
        const groups = payload["cognito:groups"];

        console.log("USER GROUPS:", groups); // DEBUGGING

        // Check if the groups array includes "admin"
        if (groups && groups.includes("admin")) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch (error) {
        console.error("Error checking admin status:", error);
        setIsAdmin(false);
      }
      setIsLoading(false); // Done loading
    };

    checkAdminStatus();
  }, []); // The empty array [] means this effect runs only once

  // Show a loading spinner while we check the user's group
  if (isLoading) {
    return <Loader size="large" />;
  }

  // Now we render the correct dashboard based on state
  return (
    <View padding="1rem 2rem">
      <Flex justifyContent="space-between" alignItems="center">
        <Heading level={1}>Hello, {user?.attributes?.name}</Heading>
        <Button onClick={signOut}>Sign Out</Button>
      </Flex>
      
      {isAdmin ? (
        // --- IF ADMIN, SHOW ADMIN PANEL ---
        <View>
          <Heading level={2}>Admin Panel</Heading>
          <AdminPanel />
        </View>
      ) : (
        // --- IF NOT ADMIN, SHOW EMPLOYEE DASHBOARD ---
        <View>
          <Heading level={2}>Employee Dashboard</Heading>
          <ApplyLeaveForm 
            onApplySuccess={() => setRefreshKey(k => k + 1)} 
          />
          <MyLeaveRequests 
            refreshKey={refreshKey}
          />
        </View>
      )}
    </View>
  );
}


// The main App component is now simpler
function App() {
  return (
    <Authenticator signUpAttributes={['name', 'phone_number']}>
      {/* We pass the 'user' and 'signOut' from Authenticator
        into our new AppContent component
      */}
      {({ signOut, user }) => (
        <AppContent user={user} signOut={signOut} />
      )}
    </Authenticator>
  );
}

export default App;