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

const PaymentMethods = () => {
  const router = useRouter();
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [userEmail, setUserEmail] = useState(null);
  const [formData, setFormData] = useState({
    cardNumber: "",
    cardHolder: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
    isDefault: false,
  });

  useEffect(() => {
    loadUserData();
    fetchPaymentMethods();
  }, []);

  const loadUserData = async () => {
    const email = await AsyncStorage.getItem("userEmail");
    setUserEmail(email);
  };

  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);
      const email = await AsyncStorage.getItem("userEmail");
      if (!email) {
        setLoading(false);
        return;
      }

      const paymentMethodsRef = collection(db, "paymentMethods");
      const q = query(paymentMethodsRef, where("userEmail", "==", email));
      const snapshot = await getDocs(q);
      const methods = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPaymentMethods(methods.sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0)));
    } catch (error) {
      console.error("Error fetching payment methods:", error);
      Alert.alert("Error", "Failed to load payment methods.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddPayment = async () => {
    if (!formData.cardNumber || !formData.cardHolder || !formData.expiryMonth || !formData.expiryYear || !formData.cvv) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (formData.cardNumber.replace(/\s/g, "").length < 16) {
      Alert.alert("Error", "Please enter a valid card number");
      return;
    }

    try {
      setLoading(true);
      const email = await AsyncStorage.getItem("userEmail");
      
      // If this is set as default, unset other defaults
      if (formData.isDefault) {
        const paymentMethodsRef = collection(db, "paymentMethods");
        const q = query(paymentMethodsRef, where("userEmail", "==", email), where("isDefault", "==", true));
        const snapshot = await getDocs(q);
        const updatePromises = snapshot.docs.map((doc) =>
          updateDoc(doc.ref, { isDefault: false })
        );
        await Promise.all(updatePromises);
      }

      const maskedCardNumber = `**** **** **** ${formData.cardNumber.slice(-4)}`;
      
      await addDoc(collection(db, "paymentMethods"), {
        userEmail: email,
        cardNumber: maskedCardNumber,
        last4: formData.cardNumber.slice(-4),
        cardHolder: formData.cardHolder,
        expiryMonth: formData.expiryMonth,
        expiryYear: formData.expiryYear,
        isDefault: formData.isDefault || paymentMethods.length === 0,
        createdAt: new Date().toISOString(),
      });

      Alert.alert("Success", "Payment method added successfully");
      setShowAddModal(false);
      setFormData({
        cardNumber: "",
        cardHolder: "",
        expiryMonth: "",
        expiryYear: "",
        cvv: "",
        isDefault: false,
      });
      fetchPaymentMethods();
    } catch (error) {
      console.error("Error adding payment method:", error);
      Alert.alert("Error", "Failed to add payment method.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePayment = (id) => {
    Alert.alert("Delete Payment Method", "Are you sure you want to delete this payment method?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "paymentMethods", id));
            Alert.alert("Success", "Payment method deleted");
            fetchPaymentMethods();
          } catch (error) {
            console.error("Error deleting payment method:", error);
            Alert.alert("Error", "Failed to delete payment method.");
          }
        },
      },
    ]);
  };

  const formatCardNumber = (text) => {
    const cleaned = text.replace(/\s/g, "");
    const match = cleaned.match(/.{1,4}/g);
    return match ? match.join(" ") : cleaned;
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
        <Text className="text-[#344054] text-2xl font-bold">Payment Methods</Text>
      </View>

      {loading && paymentMethods.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#1CBF8E" />
        </View>
      ) : (
        <ScrollView className="flex-1">
          {paymentMethods.length === 0 ? (
            <View className="flex-1 justify-center items-center px-6 py-16">
              <View className="bg-[#F9FAFB] border border-[#E4E7EC] p-8 rounded-2xl items-center w-full">
                <Ionicons name="card-outline" size={60} color="#1CBF8E" />
                <Text className="text-[#344054] text-xl font-bold mt-4">No Payment Methods</Text>
                <Text className="text-[#344054]/70 text-center mt-2">
                  Add a payment method to make checkout faster
                </Text>
              </View>
            </View>
          ) : (
            <View className="px-4 py-4">
              {paymentMethods.map((method) => (
                <View
                  key={method.id}
                  className="bg-[#F9FAFB] border border-[#E4E7EC] rounded-xl p-4 mb-3 border-l-4"
                  style={{ borderLeftColor: method.isDefault ? "#f49b33" : "transparent" }}
                >
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <View className="flex-row items-center mb-2">
                        <Ionicons name="card" size={24} color="#1CBF8E" />
                        <Text className="text-[#344054] text-lg font-bold ml-2">
                          {method.cardNumber || `**** **** **** ${method.last4}`}
                        </Text>
                        {method.isDefault && (
                          <View className="bg-[#f49b33] px-2 py-1 rounded ml-2">
                            <Text className="text-[#344054] text-xs font-bold">DEFAULT</Text>
                          </View>
                        )}
                      </View>
                      <Text className="text-[#344054]/70 text-sm">{method.cardHolder}</Text>
                      <Text className="text-[#344054]/70 text-sm">
                        Expires: {method.expiryMonth}/{method.expiryYear}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleDeletePayment(method.id)}
                      className="p-2"
                    >
                      <Ionicons name="trash-outline" size={24} color="#f44336" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            onPress={() => setShowAddModal(true)}
            className="mx-4 mb-6 bg-[#f49b33] py-4 rounded-xl flex-row items-center justify-center"
          >
            <Ionicons name="add" size={24} color="#fff" />
            <Text className="text-[#344054] text-lg font-bold ml-2">Add Payment Method</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Add Payment Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 max-h-[90%]">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-[#344054] text-2xl font-bold">Add Payment Method</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View className="mb-4">
                <Text className="text-[#344054]/70 text-sm mb-2">Card Number</Text>
                <TextInput
                  className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
                  placeholder="1234 5678 9012 3456"
                  placeholderTextColor="#888"
                  value={formData.cardNumber}
                  onChangeText={(text) =>
                    setFormData({ ...formData, cardNumber: formatCardNumber(text.replace(/\D/g, "")) })
                  }
                  keyboardType="numeric"
                  maxLength={19}
                />
              </View>

              <View className="mb-4">
                <Text className="text-[#344054]/70 text-sm mb-2">Card Holder Name</Text>
                <TextInput
                  className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
                  placeholder="John Doe"
                  placeholderTextColor="#888"
                  value={formData.cardHolder}
                  onChangeText={(text) => setFormData({ ...formData, cardHolder: text })}
                />
              </View>

              <View className="flex-row mb-4">
                <View className="flex-1 mr-2">
                  <Text className="text-[#344054]/70 text-sm mb-2">Expiry Month</Text>
                  <TextInput
                    className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
                    placeholder="MM"
                    placeholderTextColor="#888"
                    value={formData.expiryMonth}
                    onChangeText={(text) =>
                      setFormData({ ...formData, expiryMonth: text.replace(/\D/g, "").slice(0, 2) })
                    }
                    keyboardType="numeric"
                    maxLength={2}
                  />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-[#344054]/70 text-sm mb-2">Expiry Year</Text>
                  <TextInput
                    className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
                    placeholder="YY"
                    placeholderTextColor="#888"
                    value={formData.expiryYear}
                    onChangeText={(text) =>
                      setFormData({ ...formData, expiryYear: text.replace(/\D/g, "").slice(0, 2) })
                    }
                    keyboardType="numeric"
                    maxLength={2}
                  />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-[#344054]/70 text-sm mb-2">CVV</Text>
                  <TextInput
                    className="bg-[#F9FAFB] border border-[#E4E7EC] text-[#344054] p-4 rounded-lg"
                    placeholder="123"
                    placeholderTextColor="#888"
                    value={formData.cvv}
                    onChangeText={(text) =>
                      setFormData({ ...formData, cvv: text.replace(/\D/g, "").slice(0, 3) })
                    }
                    keyboardType="numeric"
                    maxLength={3}
                    secureTextEntry
                  />
                </View>
              </View>

              <TouchableOpacity
                onPress={handleAddPayment}
                disabled={loading}
                className="bg-[#f49b33] py-4 rounded-xl flex-row items-center justify-center mb-4"
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={24} color="#fff" />
                    <Text className="text-[#344054] text-lg font-bold ml-2">Add Payment Method</Text>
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

export default PaymentMethods;

