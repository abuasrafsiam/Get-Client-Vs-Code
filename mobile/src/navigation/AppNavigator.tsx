import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useAuthStore } from "../store/authStore";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

// Screens
import FreelancerHomeScreen from "../screens/freelancer/HomeScreen";
import {
  AppliedJobsScreen,
  ChatListScreen,
  NotificationsScreen,
  ProfileScreen,
  ClientMyJobsScreen,
  ClientProposalsScreen,
  ChatDetailScreen,
  SubmitProposalScreen,
} from "../screens/placeholder/PlaceholderScreens";
import JobDetailsScreen from "../screens/jobs/JobDetailsScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function FreelancerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = "home";

          if (route.name === "HomeTab") {
            iconName = !focused ? "home" : "home";
          } else if (route.name === "Applied") {
            iconName = !focused ? "card-giftcard" : "card-giftcard";
          } else if (route.name === "Chats") {
            iconName = !focused ? "chatbubble" : "chatbubble";
          } else if (route.name === "Notifications") {
            iconName = !focused ? "bell" : "bell";
          } else if (route.name === "Profile") {
            iconName = !focused ? "person" : "person";
          }

          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#0066CC",
        tabBarInactiveTintColor: "gray",
        headerShown: true,
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{ headerShown: false, title: "Jobs" }}
      />
      <Tab.Screen
        name="Applied"
        component={AppliedJobsScreen}
        options={{ title: "Applied" }}
      />
      <Tab.Screen
        name="Chats"
        component={ChatStackNavigator}
        options={{ headerShown: false, title: "Messages" }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ title: "Notifications" }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
    </Tab.Navigator>
  );
}

function ClientTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = "home";

          if (route.name === "MyJobsTab") {
            iconName = !focused ? "briefcase" : "briefcase";
          } else if (route.name === "Proposals") {
            iconName = !focused ? "assignment" : "assignment";
          } else if (route.name === "Chats") {
            iconName = !focused ? "chatbubble" : "chatbubble";
          } else if (route.name === "Notifications") {
            iconName = !focused ? "bell" : "bell";
          } else if (route.name === "Profile") {
            iconName = !focused ? "person" : "person";
          }

          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#0066CC",
        tabBarInactiveTintColor: "gray",
        headerShown: true,
      })}
    >
      <Tab.Screen
        name="MyJobsTab"
        component={MyJobsStackNavigator}
        options={{ headerShown: false, title: "My Jobs" }}
      />
      <Tab.Screen
        name="Proposals"
        component={ClientProposalsScreen}
        options={{ title: "Proposals" }}
      />
      <Tab.Screen
        name="Chats"
        component={ChatStackNavigator}
        options={{ headerShown: false, title: "Messages" }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ title: "Notifications" }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
    </Tab.Navigator>
  );
}

function HomeStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
      }}
    >
      <Stack.Screen
        name="JobsList"
        component={FreelancerHomeScreen}
        options={{ title: "Find Jobs" }}
      />
      <Stack.Screen
        name="JobDetails"
        component={JobDetailsScreen}
        options={{ title: "Job Details" }}
      />
      <Stack.Screen
        name="SubmitProposal"
        component={SubmitProposalScreen}
        options={{ title: "Submit Proposal" }}
      />
    </Stack.Navigator>
  );
}

function MyJobsStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
      }}
    >
      <Stack.Screen
        name="MyJobs"
        component={ClientMyJobsScreen}
        options={{ title: "My Jobs" }}
      />
      <Stack.Screen
        name="JobDetails"
        component={JobDetailsScreen}
        options={{ title: "Job Details" }}
      />
    </Stack.Navigator>
  );
}

function ChatStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
      }}
    >
      <Stack.Screen
        name="ChatList"
        component={ChatListScreen}
        options={{ title: "Messages" }}
      />
      <Stack.Screen
        name="ChatDetail"
        component={ChatDetailScreen}
        options={{ title: "Chat" }}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { profile } = useAuthStore();

  return (
    <NavigationContainer>
      {profile?.role === "freelancer" ? <FreelancerTabs /> : <ClientTabs />}
    </NavigationContainer>
  );
}
