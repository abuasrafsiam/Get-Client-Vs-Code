import React from "react";
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

export default function RoleSelectionScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Choose Your Role</Text>
        <Text style={styles.subtitle}>Select how you want to use GetClient</Text>

        <View style={styles.options}>
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("CreateProfile", { role: "freelancer" })}
          >
            <MaterialIcons name="person" size={48} color="#0066CC" />
            <Text style={styles.cardTitle}>Freelancer</Text>
            <Text style={styles.cardDescription}>Find and apply for jobs</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("CreateProfile", { role: "client" })}
          >
            <MaterialIcons name="business" size={48} color="#00AA00" />
            <Text style={styles.cardTitle}>Client</Text>
            <Text style={styles.cardDescription}>Post jobs and hire freelancers</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 40,
  },
  options: {
    gap: 20,
  },
  card: {
    borderWidth: 2,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 30,
    alignItems: "center",
    gap: 10,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 10,
  },
  cardDescription: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
});
