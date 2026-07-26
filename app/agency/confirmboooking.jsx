import { Modal, View, Text, TouchableOpacity, TouchableWithoutFeedback } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getAgencyById } from "../../store/agencies";
import { createBooking } from "../../services/bookingsService";
import { createNotification } from "../../services/notificationsService";

export default function ConfirmBooking({
  visible,
  onCancel,
  onConfirm,
  bookingId,
  bookingDetails,
}) {
  const router = useRouter();

  const handleConfirmPress = async () => {
    onConfirm?.();

    const email = await AsyncStorage.getItem("userEmail");
    const agency = getAgencyById(String(bookingId));
    const details = bookingDetails || {};

    if (email) {
      try {
        await createBooking({
          userEmail: email,
          agencyId: String(bookingId),
          company: agency?.name || "Agency",
          seatType: "Standard",
          departureTime: details.departureTime || details.time || "",
          arrivalTime: details.arrivalTime || "",
          duration: details.duration || "—",
          from: details.arrival || details.from || "",
          to: details.destination || details.to || "",
          seats: details.seatNumber ? `${details.seatNumber}` : "1 Seat",
          fare: details.fare ? `${details.fare} PKR` : "",
          date: details.date || "",
          status: "upcoming",
        });

        await createNotification({
          userEmail: email,
          parts: [
            { text: "Congratulation! ", bold: true },
            { text: "your seat has been Booked in ", bold: false },
            {
              text: `${details.arrival || details.from || "City"} to ${details.destination || details.to || "City"}`,
              bold: true,
            },
          ],
        });
      } catch (e) {
        console.warn("Could not persist booking/notification:", e?.message);
      }
    }

    router.push({
      pathname: "/agency/paymentmethod",
      params: {
        id: bookingId ? String(bookingId) : "",
        date: details.date || "",
        from: details.arrival || details.from || "",
        to: details.destination || details.to || "",
        time: details.departureTime || details.time || "",
        seat: details.seatNumber || "",
        fare: details.fare || "",
      },
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <TouchableWithoutFeedback onPress={onCancel}>
        <BlurView
          intensity={110}
          tint="light"
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 24,
          }}
        >
          <TouchableWithoutFeedback onPress={() => {}}>
            <View
              style={{
                width: "100%",
                maxWidth: 335,
                backgroundColor: "#FFFFFF",
                borderRadius: 20,
                borderWidth: 1.5,
                borderColor: "#1CBF8E",
                paddingHorizontal: 20,
                paddingTop: 18,
                paddingBottom: 22,
                shadowColor: "#101828",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.15,
                shadowRadius: 20,
                elevation: 10,
              }}
            >
              <TouchableOpacity
                onPress={onCancel}
                activeOpacity={0.8}
                style={{ alignSelf: "flex-end", marginBottom: 4 }}
              >
                <Ionicons name="close" size={20} color="#98A2B3" />
              </TouchableOpacity>

              <Text
                style={{
                  fontFamily: "Urbanist_700Bold",
                  fontSize: 19,
                  color: "#101828",
                  textAlign: "center",
                  marginBottom: 10,
                  lineHeight: 24,
                }}
              >
                Are You Sure To Confirm{"\n"}The Booking
              </Text>

              <Text
                style={{
                  fontFamily: "Urbanist_400Regular",
                  fontSize: 13,
                  color: "#667085",
                  textAlign: "center",
                  lineHeight: 19,
                  marginBottom: 22,
                  paddingHorizontal: 4,
                }}
              >
                Once Your Seat is confirmed you can cancel it only within 24 hours.
              </Text>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  onPress={onCancel}
                  activeOpacity={0.85}
                  style={{
                    flex: 1,
                    borderWidth: 1.5,
                    borderColor: "#1CBF8E",
                    borderRadius: 12,
                    paddingVertical: 13,
                    alignItems: "center",
                    backgroundColor: "#FFFFFF",
                  }}
                >
                  <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 15, color: "#1CBF8E" }}>
                    Cancel
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleConfirmPress}
                  activeOpacity={0.9}
                  style={{
                    flex: 1,
                    backgroundColor: "#1CBF8E",
                    borderRadius: 12,
                    paddingVertical: 13,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 15, color: "#FFFFFF" }}>
                    Confirm
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </BlurView>
      </TouchableWithoutFeedback>
    </Modal>
  );
}
