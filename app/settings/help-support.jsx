import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Linking,
  ActivityIndicator,
} from "react-native";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";

const HelpSupport = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState(null);
  const [formData, setFormData] = useState({
    subject: "",
    message: "",
    category: "general",
  });

  React.useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const email = await AsyncStorage.getItem("userEmail");
    setUserEmail(email);
  };

  const handleSubmitSupport = async () => {
    if (!formData.subject || !formData.message) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    try {
      setLoading(true);
      const email = await AsyncStorage.getItem("userEmail");

      await addDoc(collection(db, "supportTickets"), {
        userEmail: email,
        subject: formData.subject,
        message: formData.message,
        category: formData.category,
        status: "open",
        createdAt: new Date().toISOString(),
      });

      Alert.alert("Success", "Your support request has been submitted. We'll get back to you soon!", [
        {
          text: "OK",
          onPress: () => {
            setFormData({ subject: "", message: "", category: "general" });
          },
        },
      ]);
    } catch (error) {
      console.error("Error submitting support:", error);
      Alert.alert("Error", "Failed to submit support request.");
    } finally {
      setLoading(false);
    }
  };

  const faqItems = [
    {
      question: "How to find a budget friendly trip?",
      answer: "Travel during off-seasons, book early, compare prices, use public transport, and choose budget accommodations to save money",
    },
    {
      question: "Can I get a real time response?",
      answer: "Yes. Our app provides real-time updates, allowing you to receive the latest information, alerts, and responses instantly",
    },
    {
      question: "Does the app provides referral?",
      answer: "Yes. You can invite friends using the referral feature and earn rewards when they join and use the app.",
    },
    {
      question: "Is there any discount available?",
      answer: "Yes. Discounts and special offers are available and updated regularly within the app.",
    },
    {
      question: "Is there any real-time  tracker?",
      answer: "Yes. The app includes a real-time tracker, allowing you to monitor your trip, delivery, or service status live.",
    },
  ];

  const contactMethods = [
    {
      icon: "mail",
      title: "Email Support",
      subtitle: "support@citytocity.com",
      action: () => Linking.openURL("mailto:support@citytocity.com"),
    },
    {
      icon: "call",
      title: "Phone Support",
      subtitle: "1-800-CITYTOCITY",
      action: () => Linking.openURL("tel:+18003463846"),
    },
    {
      icon: "chatbubble",
      title: "Live Chat",
      subtitle: "Available 24/7",
      action: () => Alert.alert("Live Chat", "Live chat feature coming soon!"),
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-4 pt-4 pb-2 flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#1CBF8E" />
        </TouchableOpacity>
        <Text className="text-[#344054] text-2xl font-bold">Help & Support</Text>
      </View>

      <ScrollView className="flex-1">
        {/* Contact Methods */}
        <View className="px-4 py-4">
          <Text className="text-[#344054]/70 text-sm font-semibold mb-3">CONTACT US</Text>
          {contactMethods.map((method, index) => (
            <TouchableOpacity
              key={index}
              onPress={method.action}
              className="bg-[#F9FAFB] border border-[#E4E7EC] rounded-xl p-4 mb-3 flex-row items-center"
            >
              <View
                style={{ backgroundColor: "#1CBF8E0A" }}
                className="p-3 rounded-full mr-4"
              >
                <Ionicons name={method.icon} size={24} color="#1CBF8E" />
              </View>
              <View className="flex-1">
                <Text className="text-[#344054] text-lg font-semibold">{method.title}</Text>
                <Text className="text-[#344054]/70 text-sm">{method.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#fff" />
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQ Section */}
        <View className="px-4 py-4">
          <Text className="text-[#344054]/70 text-sm font-semibold mb-3">FREQUENTLY ASKED QUESTIONS</Text>
          {faqItems.map((faq, index) => (
            <View key={index} className="bg-[#F9FAFB] border border-[#E4E7EC] rounded-xl p-4 mb-3">
              <Text className="text-[#344054] font-semibold mb-2">{faq.question}</Text>
              <Text className="text-[#344054]/70 text-sm">{faq.answer}</Text>
            </View>
          ))}
        </View>

        {/* Support Form */}
        <View className="px-4 py-4">
          <Text className="text-[#344054]/70 text-sm font-semibold mb-3">SEND US A MESSAGE</Text>
          <View className="bg-[#F9FAFB] border border-[#E4E7EC] rounded-xl p-4">
            <View className="mb-4">
              <Text className="text-[#344054]/70 text-sm mb-2">Category</Text>
              <View className="flex-row flex-wrap">
                {["general", "payment", "technical"].map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setFormData({ ...formData, category: cat })}
                    className={`px-4 py-2 rounded-lg mr-2 mb-2 ${
                      formData.category === cat ? "bg-[#1CBF8E]" : "bg-white"
                    }`}
                  >
                    <Text className="text-[#344054] text-sm font-semibold capitalize">{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View className="mb-4">
              <Text className="text-[#344054]/70 text-sm mb-2">Subject *</Text>
              <TextInput
                className="bg-white text-[#344054] p-4 rounded-lg"
                placeholder="Enter subject"
                placeholderTextColor="#888"
                value={formData.subject}
                onChangeText={(text) => setFormData({ ...formData, subject: text })}
              />
            </View>

            <View className="mb-4">
              <Text className="text-[#344054]/70 text-sm mb-2">Message *</Text>
              <TextInput
                className="bg-white text-[#344054] p-4 rounded-lg"
                placeholder="Describe your issue..."
                placeholderTextColor="#888"
                value={formData.message}
                onChangeText={(text) => setFormData({ ...formData, message: text })}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity
              onPress={handleSubmitSupport}
              disabled={loading}
              className="bg-[#1CBF8E] py-4 rounded-xl flex-row items-center justify-center"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="send" size={24} color="000000" />
                  <Text className="text-[#000000] text-lg font-bold ml-2">Send Message</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default HelpSupport;

