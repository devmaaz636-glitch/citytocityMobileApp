import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Image,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { getAgencyById } from "../../store/agencies";
import digitalPaymentImg from "../../assets/images/digitalpayment.png";
import codImg from "../../assets/images/cod.png";
import FinalSeatBook from '../agency/finalseatbook'

function PaymentMethodCard({ image, title, subtitle, selected, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: selected ? "#1CBF8E" : "#FFFFFF",
        borderRadius: 16,
        paddingVertical: 18,
        paddingHorizontal: 18,
        marginBottom: 16,
        shadowColor: "#101828",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: selected ? 0.15 : 0.06,
        shadowRadius: 10,
        elevation: 4,
      }}
    >
      <Image
        source={image}
        style={{
          width: 34,
          height: 34,
          marginRight: 16,
          tintColor: selected ? "#FFFFFF" : "#101828",
        }}
        resizeMode="contain"
      />

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Urbanist_700Bold",
            fontSize: 15,
            color: selected ? "#FFFFFF" : "#101828",
            marginBottom: 2,
          }}
        >
          {title}
        </Text>
        <Text
          style={{
            fontFamily: "Urbanist_500Medium",
            fontSize: 12.5,
            color: selected ? "#EAF7F2" : "#98A2B3",
          }}
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function PaymentMethod() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const agency = getAgencyById(String(id));

  // "digital" | "cod" | null
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [showFinalSeatBook, setShowFinalSeatBook] = useState(false);

  const handleSelectDigital = () => {
    setSelectedMethod("digital");
  };

  const handleSelectCod = () => {
    setSelectedMethod("cod");
    setShowFinalSeatBook(true);
  };

  const handleCloseFinalSeatBook = () => {
    setShowFinalSeatBook(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F2F4F7" }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" backgroundColor="#F2F4F7" />

      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F2F4F7" }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 20,
            paddingTop: Platform.OS === "android" ? 8 : 4,
            paddingBottom: 12,
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.8}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: "#E8F8F2",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 18, color: "#1CBF8E" }}>{"\u2190"}</Text>
          </TouchableOpacity>

          <Text
            style={{
              fontFamily: "Urbanist_700Bold",
              fontSize: 18,
              color: "#101828",
              flex: 1,
              textAlign: "center",
              marginHorizontal: 12,
            }}
            numberOfLines={1}
          >
            {agency?.name ?? "Agency Name"}
          </Text>

          <View
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              overflow: "hidden",
              borderWidth: 2,
              borderColor: "#E4E7EC",
              backgroundColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {agency?.image ? (
              <Image
                source={agency.image}
                style={{ width: 42, height: 42 }}
                resizeMode="cover"
              />
            ) : null}
          </View>
        </View>
      </SafeAreaView>

      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <Text
          style={{
            fontFamily: "Urbanist_700Bold",
            fontSize: 20,
            color: "#101828",
            marginBottom: 20,
          }}
        >
          Choose Payment Method
        </Text>

        <PaymentMethodCard
          image={digitalPaymentImg}
          title="Digital Payment"
          subtitle="Faster and safer way to send money"
          selected={selectedMethod === "digital"}
          onPress={handleSelectDigital}
        />

        <PaymentMethodCard
          image={codImg}
          title="Pay Later"
          subtitle="Faster and safer way to send"
          selected={selectedMethod === "cod"}
          onPress={handleSelectCod}
        />
      </View>

      <FinalSeatBook
        visible={showFinalSeatBook}
        onCancel={handleCloseFinalSeatBook}
        bookingId={id}
      />
    </View>
  );
}