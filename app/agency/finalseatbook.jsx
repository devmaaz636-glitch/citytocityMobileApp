import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Share,
  Platform,
  Alert,
} from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

function MiniField({ label, value }) {
  return (
    <View style={{ flex: 1 }}>
      <Text
        style={{ fontFamily: "Urbanist_600SemiBold" }}
        className="text-[8px] text-[#98A2B3] mb-0.5"
        numberOfLines={1}
      >
        {label}
      </Text>
      <Text
        style={{ fontFamily: "Urbanist_700Bold" }}
        className="text-[10px] text-[#101828]"
        numberOfLines={1}
      >
        {value ?? "-"}
      </Text>
    </View>
  );
}

function MiniRow({ left, right }) {
  return (
    <View className="flex-row mb-2">
      <MiniField label={left.label} value={left.value} />
      <MiniField label={right.label} value={right.value} />
    </View>
  );
}

export default function ConfirmBooking({
  visible,
  onCancel,
  onConfirm,
  bookingId,
  bookingDetails,
}) {
  const router = useRouter();

  const details = {
    seatNumber: bookingDetails?.seatNumber ?? "-",
    year: bookingDetails?.year ?? "-",
    date: bookingDetails?.date ?? "-",
    destination: bookingDetails?.destination ?? "-",
    departureTime: bookingDetails?.departureTime ?? "-",
    arrivalTime: bookingDetails?.arrivalTime ?? "-",
    fare: bookingDetails?.fare ?? "-",
    arrival: bookingDetails?.arrival ?? "-",
  };

  const bookingMessage = `Booking Details

Seat Number: ${details.seatNumber}
Year: ${details.year}
Date: ${details.date}
Destination: ${details.destination}
Departure Time: ${details.departureTime}
Arrival Time: ${details.arrivalTime}
Fare: ${details.fare}
Arrival: ${details.arrival}`;

  const handleConfirmPress = () => {
    onConfirm?.();
    router.push({
      pathname: "/agency/paymentmethod",
      params: bookingId ? { id: bookingId } : undefined,
    });
  };

  const handlePrint = async () => {
    try {
      const html = `
        <html>
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 24px;
                color: #101828;
              }
              h1 {
                font-size: 22px;
                margin-bottom: 16px;
              }
              .card {
                border: 1px solid #D0D5DD;
                border-radius: 12px;
                padding: 16px;
                margin-top: 12px;
              }
              .row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 10px;
              }
              .label {
                font-size: 12px;
                color: #667085;
              }
              .value {
                font-size: 14px;
                font-weight: bold;
                color: #101828;
              }
            </style>
          </head>
          <body>
            <h1>Booking Details</h1>
            <div class="card">
              <div class="row"><div class="label">Seat Number</div><div class="value">${details.seatNumber}</div></div>
              <div class="row"><div class="label">Year</div><div class="value">${details.year}</div></div>
              <div class="row"><div class="label">Date</div><div class="value">${details.date}</div></div>
              <div class="row"><div class="label">Destination</div><div class="value">${details.destination}</div></div>
              <div class="row"><div class="label">Departure Time</div><div class="value">${details.departureTime}</div></div>
              <div class="row"><div class="label">Arrival Time</div><div class="value">${details.arrivalTime}</div></div>
              <div class="row"><div class="label">Fare</div><div class="value">${details.fare}</div></div>
              <div class="row"><div class="label">Arrival</div><div class="value">${details.arrival}</div></div>
            </div>
          </body>
        </html>
      `;

      if (Platform.OS === "web") {
        const printWindow = window.open("", "_blank");
        if (printWindow) {
          printWindow.document.write(html);
          printWindow.document.close();
          printWindow.focus();
          printWindow.print();
        }
        return;
      }

      const { uri } = await Print.printToFileAsync({ html });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert("Print", "Printing is not available on this device.");
      }
    } catch (error) {
      console.error("Print error:", error);
      Alert.alert("Error", "Failed to print booking details.");
    }
  };

  const handleShareWhatsApp = async () => {
    try {
      const message = bookingMessage;

      if (Platform.OS === "web") {
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, "_blank");
        return;
      }

      await Share.share({
        message,
      });
    } catch (error) {
      console.error("Share error:", error);
      Alert.alert("Error", "Failed to share booking details.");
    }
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
          className="flex-1 items-center justify-center px-6"
        >
          <TouchableWithoutFeedback onPress={() => {}}>
            <View
              className="w-full bg-white rounded-[24px] px-5 pt-5 pb-6"
              style={{
                maxWidth: 335,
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
                className="self-end mb-1"
              >
                <Ionicons name="close" size={20} color="#98A2B3" />
              </TouchableOpacity>

              <View className="items-center justify-center mb-5">
                <View
                  className="items-center justify-center rounded-full border-2 border-[#1CBF8E] bg-white"
                  style={{ width: 240, height: 250 }}
                >
                  <View
                    className="border border-dashed border-[#D0D5DD] bg-[#EAF7F2] rounded-[10px] px-3 pt-2.5 pb-1.5"
                    style={{ width: 160 }}
                  >
                    <Text
                      style={{ fontFamily: "Urbanist_700Bold" }}
                      className="text-[10px] text-[#101828] mb-1.5"
                    >
                      Booking Details
                    </Text>

                    <MiniRow
                      left={{ label: "Seat Number", value: details.seatNumber }}
                      right={{ label: "Year", value: details.year }}
                    />
                    <MiniRow
                      left={{ label: "Date", value: details.date }}
                      right={{ label: "Destination", value: details.destination }}
                    />
                    <MiniRow
                      left={{ label: "Departure Time", value: details.departureTime }}
                      right={{ label: "Arrival Time", value: details.arrivalTime }}
                    />
                    <MiniRow
                      left={{ label: "Fare", value: details.fare }}
                      right={{ label: "Arrival", value: details.arrival }}
                    />
                  </View>
                </View>
              </View>

              <Text
                style={{ fontFamily: "Urbanist_700Bold" }}
                className="text-[22px] text-[#101828] text-center mb-2.5 leading-7"
              >
                Congratulations
              </Text>

              <Text
                style={{ fontFamily: "Urbanist_500Medium" }}
                className="text-[14px] text-[#667085] text-center leading-5 mb-6 px-2"
              >
                Your seat was booked successfully and we have sent an email!
              </Text>

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={handlePrint}
                  activeOpacity={0.85}
                  className="flex-1 flex-row items-center justify-center gap-1 border-[1.5px] border-[#1CBF8E] rounded-xl py-3 bg-white"
                >
                  <Text
                    style={{ fontFamily: "Urbanist_700Bold" }}
                    className="text-[13px] text-[#1CBF8E]"
                    numberOfLines={1}
                  >
                    Take out a print
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleShareWhatsApp}
                  activeOpacity={0.9}
                  className="flex-1 flex-row items-center justify-center gap-1 bg-[#1CBF8E] rounded-xl py-3"
                >
                  {/* <Ionicons name="logo-whatsapp" size={15} color="#FFFFFF" /> */}
                  <Text
                    style={{ fontFamily: "Urbanist_700Bold" }}
                    className="text-[13px] text-white"
                    numberOfLines={1}
                  >
                    Share it on WhatsApp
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