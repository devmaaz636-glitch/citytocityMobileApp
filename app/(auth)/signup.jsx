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
import { createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import { doc, getFirestore, setDoc } from "firebase/firestore";
import { useRouter } from "expo-router";
import { Formik } from "formik";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import validationSchema from "../../utils/signupSchema";
import { createAndStoreOtp, showDemoOtpAlert } from "../../utils/otpService";

import signupImage from "../../assets/images/signup.png";

export default function Signup() {
  const router = useRouter();
  const auth = getAuth();
  const db = getFirestore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSignup = async (values) => {
    try {
      const userCredentials = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );

      await setDoc(doc(db, "users", userCredentials.user.uid), {
        userName: values.userName,
        email: values.email,
        createdAt: new Date(),
      });

      const code = await createAndStoreOtp(values.email, 4);
      showDemoOtpAlert({
        code,
        destination: values.email,
        method: "email",
      });

      router.replace({ pathname: "/otp", params: { email: values.email } });
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        Alert.alert("Sign Up Failed", "This email is already registered.");
      } else {
        Alert.alert("Error", "Something went wrong. Try again.");
      }
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F2F4F7]">
      <StatusBar barStyle="dark-content" backgroundColor="#F2F4F7" />

      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="px-6 pt-4 flex-1">
          {/* Car illustration */}
          <View className="items-center mb-2">
            <Image
              source={signupImage}
              resizeMode="contain"
              style={{ width: 220, height: 140 }}
            />
          </View>

          {/* Title */}
          <Text className="text-3xl font-bold text-gray-900 mb-1">
            Sign Up
          </Text>
          <Text className="text-sm text-gray-500 mb-6">
            Please fill your detail to access your account.
          </Text>

          <Formik
            initialValues={{
              userName: "",
              email: "",
              password: "",
              confirmPassword: "",
            }}
            validationSchema={validationSchema}
            onSubmit={handleSignup}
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
                {/* User Name */}
                <Text className="text-sm font-medium text-gray-700 mb-1.5">
                  User Name
                </Text>
                <View className="flex-row items-center border border-[#E4E7EC] rounded-xl px-4 mb-1 bg-white">
                  <TextInput
                    className="flex-1 py-3.5 text-sm"
                    style={{ color: "#344054" }}
                    placeholder="Enter your user name"
                    placeholderTextColor="#98A2B3"
                    autoCapitalize="words"
                    onChangeText={handleChange("userName")}
                    onBlur={handleBlur("userName")}
                    value={values.userName}
                  />
                  {values.userName.length > 0 && (
                    <TouchableOpacity
                      onPress={() => setFieldValue("userName", "")}
                    >
                      <Ionicons
                        name="close-circle-outline"
                        size={20}
                        color="#98A2B3"
                      />
                    </TouchableOpacity>
                  )}
                </View>
                {errors.userName && touched.userName && (
                  <Text className="text-red-500 text-xs mb-2">
                    {errors.userName}
                  </Text>
                )}

                {/* Email */}
                <Text className="text-sm font-medium text-gray-700 mb-1.5 mt-4">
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
                </View>
                {errors.email && touched.email && (
                  <Text className="text-red-500 text-xs mb-2">
                    {errors.email}
                  </Text>
                )}

                {/* Create Password */}
                <Text className="text-sm font-medium text-gray-700 mb-1.5 mt-4">
                  Create Password
                </Text>
                <View className="flex-row items-center border border-[#E4E7EC] rounded-xl px-4 mb-1 bg-white">
                  <TextInput
                    className="flex-1 py-3.5 text-sm"
                    style={{ color: "#344054" }}
                    placeholder="Create a password"
                    placeholderTextColor="#98A2B3"
                    secureTextEntry={!showPassword}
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

                {/* Confirm Password */}
                <Text className="text-sm font-medium text-gray-700 mb-1.5 mt-4">
                  Confirm Password
                </Text>
                <View className="flex-row items-center border border-[#E4E7EC] rounded-xl px-4 mb-1 bg-white">
                  <TextInput
                    className="flex-1 py-3.5 text-sm"
                    style={{ color: "#344054" }}
                    placeholder="Confirm your password"
                    placeholderTextColor="#98A2B3"
                    secureTextEntry={!showConfirmPassword}
                    onChangeText={handleChange("confirmPassword")}
                    onBlur={handleBlur("confirmPassword")}
                    value={values.confirmPassword}
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    <Ionicons
                      name={
                        showConfirmPassword
                          ? "eye-outline"
                          : "eye-off-outline"
                      }
                      size={20}
                      color="#98A2B3"
                    />
                  </TouchableOpacity>
                </View>
                {errors.confirmPassword && touched.confirmPassword && (
                  <Text className="text-red-500 text-xs mb-2">
                    {errors.confirmPassword}
                  </Text>
                )}

                {/* Submit */}
                <TouchableOpacity
                  onPress={handleSubmit}
                  className="py-4 mt-6 mb-2 rounded-2xl bg-green-600 items-center justify-center"
                  activeOpacity={0.85}
                >
                  <Text className="text-white text-base font-semibold">
                    Sign in
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </Formik>

          {/* Footer link */}
          <TouchableOpacity
            className="flex-row items-center justify-center mt-4 mb-6"
            onPress={() => router.push("/signin")}
          >
            <Text className="text-sm text-gray-500">
              Already have an account?{" "}
            </Text>
            <Text className="text-sm font-semibold text-green-600">
              Sign In
            </Text>
            
          </TouchableOpacity>
        </View>
         <View className="items-center pb-12">
        <View
          className="w-32 h-1.5 rounded-full"
          style={{ backgroundColor: "#344054D9" }}
        />
      </View> 
      </ScrollView>
    </SafeAreaView>
  );
}