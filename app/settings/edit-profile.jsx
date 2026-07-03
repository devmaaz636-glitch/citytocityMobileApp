import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { collection, getDocs, query, where, updateDoc, doc, addDoc } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";

const EditProfile = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    dateOfBirth: "",
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const email = await AsyncStorage.getItem("userEmail");
      const name = await AsyncStorage.getItem("userName");
      setUserEmail(email);
      setFormData({
        fullName: name || "",
        email: email || "",
        phoneNumber: "",
        dateOfBirth: "",
      });

      // Try to load from Firebase user profile
      if (email) {
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("email", "==", email));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const userData = snapshot.docs[0].data();
          setFormData({
            fullName: userData.fullName || name || "",
            email: userData.email || email || "",
            phoneNumber: userData.phoneNumber || "",
            dateOfBirth: userData.dateOfBirth || "",
          });
        }
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  const handleSaveProfile = async () => {
    if (!formData.fullName || !formData.email) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);
      const email = await AsyncStorage.getItem("userEmail");

      // Update or create user profile in Firebase
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        // Update existing profile
        const userDoc = snapshot.docs[0];
        await updateDoc(doc(db, "users", userDoc.id), {
          fullName: formData.fullName,
          phoneNumber: formData.phoneNumber,
          dateOfBirth: formData.dateOfBirth,
          updatedAt: new Date().toISOString(),
        });
      } else {
        // Create new profile
        await addDoc(collection(db, "users"), {
          email: formData.email,
          fullName: formData.fullName,
          phoneNumber: formData.phoneNumber,
          dateOfBirth: formData.dateOfBirth,
          createdAt: new Date().toISOString(),
        });
      }

      // Update AsyncStorage
      await AsyncStorage.setItem("userName", formData.fullName);

      Alert.alert("Success", "Profile updated successfully", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.error("Error saving profile:", error);
      Alert.alert("Error", "Failed to save profile.");
    } finally {
      setLoading(false);
    }
  };

  if (!userEmail) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center px-6">
        <View className="bg-[#F9FAFB] border border-[#E4E7EC] p-8 rounded-2xl items-center w-full">
          <Ionicons name="lock-closed" size={60} color="#1CBF8E" />
          <Text className="text-[#344054] text-xl font-bold mt-4">Sign In Required</Text>
          <TouchableOpacity
            onPress={() => router.push("/(auth)/signin")}
            className="bg-[#f49b33] px-8 py-4 rounded-lg w-full mt-6"
          >
            <Text className="text-[#344054] text-lg font-bold text-center">Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-4 pt-4 pb-2 flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#1CBF8E" />
        </TouchableOpacity>
        <Text className="text-[#344054] text-2xl font-bold">Edit Profile</Text>
      </View>

      <ScrollView className="flex-1">
        <View className="px-4 py-4">
          {/* Profile Picture Section */}
          <View className="items-center mb-6">
            <View
              style={{ backgroundColor: "#1CBF8E0A" }}
              className="w-24 h-24 rounded-full items-center justify-center mb-4"
            >
              <Ionicons name="person" size={48} color="#1CBF8E" />
            </View>
            <TouchableOpacity className="bg-[#F9FAFB] border border-[#E4E7EC] px-6 py-2 rounded-lg">
              <Text className="text-[#1CBF8E] font-semibold">Change Photo</Text>
            </TouchableOpacity>
          </View>

          {/* Form Fields */}
          <View className="mb-4">
            <Text className="text-[#344054]/70 text-sm mb-2">Full Name *</Text>
            <TextInput
              className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
              placeholder="John Doe"
              placeholderTextColor="#888"
              value={formData.fullName}
              onChangeText={(text) => setFormData({ ...formData, fullName: text })}
            />
          </View>

          <View className="mb-4">
            <Text className="text-[#344054]/70 text-sm mb-2">Email *</Text>
            <TextInput
              className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
              placeholder="john@example.com"
              placeholderTextColor="#888"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={false}
            />
            <Text className="text-[#344054]/50 text-xs mt-1">
              Email cannot be changed
            </Text>
          </View>

          <View className="mb-4">
            <Text className="text-[#344054]/70 text-sm mb-2">Phone Number</Text>
            <TextInput
              className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
              placeholder="+1 234 567 8900"
              placeholderTextColor="#888"
              value={formData.phoneNumber}
              onChangeText={(text) => setFormData({ ...formData, phoneNumber: text })}
              keyboardType="phone-pad"
            />
          </View>

          <View className="mb-6">
            <Text className="text-[#344054]/70 text-sm mb-2">Date of Birth</Text>
            <TextInput
              className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
              placeholder="MM/DD/YYYY"
              placeholderTextColor="#888"
              value={formData.dateOfBirth}
              onChangeText={(text) => setFormData({ ...formData, dateOfBirth: text })}
            />
          </View>

          <TouchableOpacity
            onPress={handleSaveProfile}
            disabled={loading}
            className="bg-[#f49b33] py-4 rounded-xl flex-row items-center justify-center mb-6"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={24} color="#fff" />
                <Text className="text-[#344054] text-lg font-bold ml-2">Save Changes</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EditProfile;

