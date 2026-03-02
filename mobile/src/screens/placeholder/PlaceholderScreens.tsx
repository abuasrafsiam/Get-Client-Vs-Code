import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function AppliedJobsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Applied Jobs</Text>
      <Text style={styles.placeholder}>Your applied jobs will appear here</Text>
    </View>
  );
}

export function ChatListScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Messages</Text>
      <Text style={styles.placeholder}>Your conversations will appear here</Text>
    </View>
  );
}

export function NotificationsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Notifications</Text>
      <Text style={styles.placeholder}>Your notifications will appear here</Text>
    </View>
  );
}

export function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Profile</Text>
      <Text style={styles.placeholder}>Your profile information will appear here</Text>
    </View>
  );
}

export function ClientMyJobsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>My Jobs</Text>
      <Text style={styles.placeholder}>Your posted jobs will appear here</Text>
    </View>
  );
}

export function ClientProposalsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Proposals</Text>
      <Text style={styles.placeholder}>Proposals for your jobs will appear here</Text>
    </View>
  );
}

export function ChatDetailScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Chat</Text>
      <Text style={styles.placeholder}>Chat messages will appear here</Text>
    </View>
  );
}

export function SubmitProposalScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Submit Proposal</Text>
      <Text style={styles.placeholder}>Proposal form will appear here</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  placeholder: {
    fontSize: 14,
    color: "#999",
  },
});
