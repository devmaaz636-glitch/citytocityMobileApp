import {
  ScrollView,
  StatusBar,
  TouchableOpacity,
  View,
  Text,
  TextInput,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Formik } from "formik";
import * as Yup from "yup";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { auth, db } from "../../config/firebaseConfig";

import signinImage from "../../assets/images/signin.png";

const validationSchema = Yup.object().shape({
  email: Yup.string()
    .required("Email is required")
    .email("Invalid email format"),
  password: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export default function Signin() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSignin = async (values) => {
    try {
      const userCredentials = await signInWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );

      const userDoc = await getDoc(doc(db, "users", userCredentials.user.uid));
      if (!userDoc.exists()) {
        Alert.alert("Error", "User data not found");
        return;
      }

      await AsyncStorage.setItem("userEmail", values.email);
      await AsyncStorage.removeItem("isGuest");
      router.replace("/home");
    } catch (error) {
      if (error.code === "auth/wrong-password") {
        Alert.alert("Sign In Failed", "Incorrect password");
      } else if (error.code === "auth/user-not-found") {
        Alert.alert("Sign In Failed", "No user found with this email");
      } else if (error.code === "auth/invalid-credential") {
        Alert.alert("Sign In Failed", "Invalid email or password");
      } else {
        Alert.alert("Sign In Error", "Something went wrong. Try again.");
      }
    }
  };

  const handleGoogleSignIn = () => {
    Alert.alert(
      "Google Sign In",
      "Google authentication will be connected here. For now, use email sign in."
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F2F4F7]">
      <StatusBar barStyle="dark-content" backgroundColor="#F2F4F7" />

      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="px-6 pt-4 flex-1">
          {/* Car illustration */}
          <View className="items-center mb-2">
            <Image
              source={signinImage}
              resizeMode="contain"
              style={{ width: 220, height: 140 }}
            />
          </View>

          {/* Title */}
          <Text className="text-3xl font-bold text-gray-900 mb-1">
            Sign In
          </Text>
          <Text className="text-sm text-gray-500 mb-6">
            Please fill your detail to access your account.
          </Text>

          <Formik
            initialValues={{ email: "", password: "" }}
            validationSchema={validationSchema}
            onSubmit={handleSignin}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              setFieldValue,
              values,
              errors,
              touched,
            }) => (
              <View>
                {/* Email */}
                <Text className="text-sm font-medium text-gray-700 mb-1.5">
                  Email
                </Text>
                <View className="flex-row items-center border border-[#E4E7EC] rounded-xl px-4 mb-1 bg-white">
                  <TextInput
                    className="flex-1 py-3.5 text-sm"
                    style={{ color: "#344054" }}
                    placeholder="example@gmail.com"
                    placeholderTextColor="#98A2B3"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onChangeText={handleChange("email")}
                    onBlur={handleBlur("email")}
                    value={values.email}
                  />
                  {values.email.length > 0 && (
                    <TouchableOpacity
                      onPress={() => setFieldValue("email", "")}
                    >
                      <Ionicons
                        name="close-circle-outline"
                        size={20}
                        color="#98A2B3"
                      />
                    </TouchableOpacity>
                  )}
                </View>
                {errors.email && touched.email && (
                  <Text className="text-red-500 text-xs mb-2">
                    {errors.email}
                  </Text>
                )}

                {/* Password */}
                <Text className="text-sm font-medium text-gray-700 mb-1.5 mt-4">
                  Password
                </Text>
                <View className="flex-row items-center border border-[#E4E7EC] rounded-xl px-4 mb-1 bg-white">
                  <TextInput
                    className="flex-1 py-3.5 text-sm"
                    style={{ color: "#344054" }}
                    placeholder="Enter your password"
                    placeholderTextColor="#98A2B3"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    onChangeText={handleChange("password")}
                    onBlur={handleBlur("password")}
                    value={values.password}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Ionicons
                      name={showPassword ? "eye-outline" : "eye-off-outline"}
                      size={20}
                      color="#98A2B3"
                    />
                  </TouchableOpacity>
                </View>
                {errors.password && touched.password && (
                  <Text className="text-red-500 text-xs mb-2">
                    {errors.password}
                  </Text>
                )}

                {/* Remember me + Forgot password */}
                <View className="flex-row items-center justify-between mt-3 mb-2">
                  <TouchableOpacity
                    className="flex-row items-center"
                    onPress={() => setRememberMe(!rememberMe)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={rememberMe ? "checkbox" : "square-outline"}
                      size={18}
                      color={rememberMe ? "#16A34A" : "#98A2B3"}
                    />
                    <Text className="text-sm text-gray-600 ml-2">
                      Remember me
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => router.push("/forgot-password")}
                  >
                    <Text className="text-sm text-gray-600">
                      Forgot Password?
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Sign in button */}
                <TouchableOpacity
                  onPress={handleSubmit}
                  className="py-4 mt-2 mb-4 rounded-2xl bg-green-600 items-center justify-center"
                  activeOpacity={0.85}
                >
                  <Text className="text-white text-base font-semibold">
                    Sign in
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </Formik>

          {/* Google sign in */}
          <TouchableOpacity
            onPress={handleGoogleSignIn}
            className="py-4 mb-4 bg-white rounded-2xl flex-row items-center justify-center border border-[#E4E7EC]"
            activeOpacity={0.85}
          >
            <Ionicons name="logo-google" size={20} color="#DB4437" />
            <Text className="text-[15px] font-semibold text-gray-700 ml-3">
              Sign in with Google
            </Text>
          </TouchableOpacity>

          {/* Footer link */}
          <TouchableOpacity
            className="flex-row items-center justify-center mt-3 mb-6"
            onPress={() => router.push("/signup")}
          >
            <Text className="text-sm text-gray-500">
              Do not have an account?{" "}
            </Text>
            <Text className="text-sm font-semibold text-green-600">
              Sign Up
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Decorative home indicator bar (matches iOS mockup look) */}
      <View className="items-center pb-12">
        <View
          className="w-32 h-1.5 rounded-full"
          style={{ backgroundColor: "#344054D9" }}
        />
      </View>
    </SafeAreaView>
  );
}