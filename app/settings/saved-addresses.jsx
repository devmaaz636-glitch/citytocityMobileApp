import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { collection, getDocs, addDoc, deleteDoc, updateDoc, doc, query, where } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";

const SavedAddresses = () => {
  const router = useRouter();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [userEmail, setUserEmail] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    address: "",
    city: "",
    postalCode: "",
    isDefault: false,
  });

  useEffect(() => {
    loadUserData();
    fetchAddresses();
  }, []);

  const loadUserData = async () => {
    const email = await AsyncStorage.getItem("userEmail");
    setUserEmail(email);
  };

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const email = await AsyncStorage.getItem("userEmail");
      if (!email) {
        setLoading(false);
        return;
      }

      const addressesRef = collection(db, "savedAddresses");
      const q = query(addressesRef, where("userEmail", "==", email));
      const snapshot = await getDocs(q);
      const addressList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setAddresses(addressList.sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0)));
    } catch (error) {
      console.error("Error fetching addresses:", error);
      Alert.alert("Error", "Failed to load addresses.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAddress = async () => {
    if (!formData.fullName || !formData.address || !formData.city || !formData.postalCode) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);
      const email = await AsyncStorage.getItem("userEmail");

      // If this is set as default, unset other defaults
      if (formData.isDefault) {
        const addressesRef = collection(db, "savedAddresses");
        const q = query(addressesRef, where("userEmail", "==", email), where("isDefault", "==", true));
        const snapshot = await getDocs(q);
        const updatePromises = snapshot.docs.map((doc) =>
          updateDoc(doc.ref, { isDefault: false })
        );
        await Promise.all(updatePromises);
      }

      if (editingAddress) {
        // Update existing address
        await updateDoc(doc(db, "savedAddresses", editingAddress.id), {
          ...formData,
          updatedAt: new Date().toISOString(),
        });
        Alert.alert("Success", "Address updated successfully");
      } else {
        // Add new address
        await addDoc(collection(db, "savedAddresses"), {
          userEmail: email,
          ...formData,
          isDefault: formData.isDefault || addresses.length === 0,
          createdAt: new Date().toISOString(),
        });
        Alert.alert("Success", "Address added successfully");
      }

      setShowAddModal(false);
      setEditingAddress(null);
      setFormData({
        fullName: "",
        phoneNumber: "",
        address: "",
        city: "",
        postalCode: "",
        isDefault: false,
      });
      fetchAddresses();
    } catch (error) {
      console.error("Error saving address:", error);
      Alert.alert("Error", "Failed to save address.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setFormData({
      fullName: address.fullName || "",
      phoneNumber: address.phoneNumber || "",
      address: address.address || "",
      city: address.city || "",
      postalCode: address.postalCode || "",
      isDefault: address.isDefault || false,
    });
    setShowAddModal(true);
  };

  const handleDeleteAddress = (id) => {
    Alert.alert("Delete Address", "Are you sure you want to delete this address?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "savedAddresses", id));
            Alert.alert("Success", "Address deleted");
            fetchAddresses();
          } catch (error) {
            console.error("Error deleting address:", error);
            Alert.alert("Error", "Failed to delete address.");
          }
        },
      },
    ]);
  };

  const handleSetDefault = async (id) => {
    try {
      // Unset all defaults
      const addressesRef = collection(db, "savedAddresses");
      const email = await AsyncStorage.getItem("userEmail");
      const q = query(addressesRef, where("userEmail", "==", email), where("isDefault", "==", true));
      const snapshot = await getDocs(q);
      const updatePromises = snapshot.docs.map((doc) =>
        updateDoc(doc.ref, { isDefault: false })
      );
      await Promise.all(updatePromises);

      // Set this as default
      await updateDoc(doc(db, "savedAddresses", id), { isDefault: true });
      fetchAddresses();
    } catch (error) {
      console.error("Error setting default address:", error);
      Alert.alert("Error", "Failed to set default address.");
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
        <Text className="text-[#344054] text-2xl font-bold">Saved Addresses</Text>
      </View>

      {loading && addresses.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#1CBF8E" />
        </View>
      ) : (
        <ScrollView className="flex-1">
          {addresses.length === 0 ? (
            <View className="flex-1 justify-center items-center px-6 py-16">
              <View className="bg-[#F9FAFB] border border-[#E4E7EC] p-8 rounded-2xl items-center w-full">
                <Ionicons name="location-outline" size={60} color="#1CBF8E" />
                <Text className="text-[#344054] text-xl font-bold mt-4">No Saved Addresses</Text>
                <Text className="text-[#344054]/70 text-center mt-2">
                  Add an address to make checkout faster
                </Text>
              </View>
            </View>
          ) : (
            <View className="px-4 py-4">
              {addresses.map((address) => (
                <View
                  key={address.id}
                  className="bg-[#F9FAFB] border border-[#E4E7EC] rounded-xl p-4 mb-3 border-l-4"
                  style={{ borderLeftColor: address.isDefault ? "#f49b33" : "transparent" }}
                >
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <View className="flex-row items-center mb-2">
                        <Ionicons name="location" size={24} color="#1CBF8E" />
                        {address.isDefault && (
                          <View className="bg-[#f49b33] px-2 py-1 rounded ml-2">
                            <Text className="text-[#344054] text-xs font-bold">DEFAULT</Text>
                          </View>
                        )}
                      </View>
                      <Text className="text-[#344054] font-semibold mb-1">{address.fullName}</Text>
                      {address.phoneNumber && (
                        <Text className="text-[#344054]/70 text-sm mb-1">{address.phoneNumber}</Text>
                      )}
                      <Text className="text-[#344054]/70 text-sm">{address.address}</Text>
                      <Text className="text-[#344054]/70 text-sm">
                        {address.city}, {address.postalCode}
                      </Text>
                    </View>
                    <View className="flex-row">
                      {!address.isDefault && (
                        <TouchableOpacity
                          onPress={() => handleSetDefault(address.id)}
                          className="p-2 mr-2"
                        >
                          <Ionicons name="star-outline" size={24} color="#1CBF8E" />
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        onPress={() => handleEditAddress(address)}
                        className="p-2 mr-2"
                      >
                        <Ionicons name="pencil" size={24} color="#4CAF50" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleDeleteAddress(address.id)}
                        className="p-2"
                      >
                        <Ionicons name="trash-outline" size={24} color="#f44336" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            onPress={() => {
              setEditingAddress(null);
              setFormData({
                fullName: "",
                phoneNumber: "",
                address: "",
                city: "",
                postalCode: "",
                isDefault: false,
              });
              setShowAddModal(true);
            }}
            className="mx-4 mb-6 bg-[#f49b33] py-4 rounded-xl flex-row items-center justify-center"
          >
            <Ionicons name="add" size={24} color="#fff" />
            <Text className="text-[#344054] text-lg font-bold ml-2">Add New Address</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Add/Edit Address Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowAddModal(false);
          setEditingAddress(null);
        }}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 max-h-[90%]">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-[#344054] text-2xl font-bold">
                {editingAddress ? "Edit Address" : "Add New Address"}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowAddModal(false);
                  setEditingAddress(null);
                }}
              >
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
            </View>

            <ScrollView>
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

              <View className="mb-4">
                <Text className="text-[#344054]/70 text-sm mb-2">Street Address *</Text>
                <TextInput
                  className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
                  placeholder="123 Main Street"
                  placeholderTextColor="#888"
                  value={formData.address}
                  onChangeText={(text) => setFormData({ ...formData, address: text })}
                  multiline
                />
              </View>

              <View className="flex-row mb-4">
                <View className="flex-1 mr-2">
                  <Text className="text-[#344054]/70 text-sm mb-2">City *</Text>
                  <TextInput
                    className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
                    placeholder="New York"
                    placeholderTextColor="#888"
                    value={formData.city}
                    onChangeText={(text) => setFormData({ ...formData, city: text })}
                  />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-[#344054]/70 text-sm mb-2">Postal Code *</Text>
                  <TextInput
                    className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
                    placeholder="10001"
                    placeholderTextColor="#888"
                    value={formData.postalCode}
                    onChangeText={(text) => setFormData({ ...formData, postalCode: text })}
                  />
                </View>
              </View>

              <TouchableOpacity
                onPress={() => setFormData({ ...formData, isDefault: !formData.isDefault })}
                className="flex-row items-center mb-6"
              >
                <View
                  className={`w-6 h-6 rounded border-2 mr-3 items-center justify-center ${
                    formData.isDefault ? "bg-[#f49b33] border-[#f49b33]" : "border-white/30"
                  }`}
                >
                  {formData.isDefault && <Ionicons name="checkmark" size={16} color="#fff" />}
                </View>
                <Text className="text-[#344054]">Set as default address</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSaveAddress}
                disabled={loading}
                className="bg-[#f49b33] py-4 rounded-xl flex-row items-center justify-center mb-4"
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={24} color="#fff" />
                    <Text className="text-[#344054] text-lg font-bold ml-2">
                      {editingAddress ? "Update Address" : "Add Address"}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default SavedAddresses;

